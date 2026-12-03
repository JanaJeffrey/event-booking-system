
import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Event, { EventStatus } from "../models/Event";
import Booking, { BookingStatus } from "../models/Booking";
import { UserRole } from "../models/User";
import { CreateBookingInput } from "../validators/booking.validator";

export class BookingError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "BookingError";
  }
}

interface BookingActor {
  id: string;
  role: UserRole;
}

interface BookingPagination {
  page: number;
  limit: number;
}

// Generate a unique human-readable booking reference.
const generateBookingReference = (): string => {
  const randomPart = randomBytes(6)
    .toString("hex")
    .toUpperCase();

  return `EVT-${Date.now()}-${randomPart}`;
};

// CREATE BOOKING
export const createBooking = async (
  actor: BookingActor,
  data: CreateBookingInput
) => {
  if (!mongoose.isValidObjectId(data.eventId)) {
    throw new BookingError("Invalid event ID", 400);
  }

  if (!mongoose.isValidObjectId(data.ticketTypeId)) {
    throw new BookingError("Invalid ticket type ID", 400);
  }

  const session = await mongoose.startSession();

  const bookingReference = generateBookingReference();

  try {
    let createdBooking: InstanceType<typeof Booking> | null = null;

    await session.withTransaction(async () => {
      // Atomically reserve the requested ticket quantity.
      const event = await Event.findOneAndUpdate(
        {
          _id: data.eventId,
          status: EventStatus.PUBLISHED,
          eventDate: { $gt: new Date() },

          ticketTypes: {
            $elemMatch: {
              _id: new mongoose.Types.ObjectId(
                data.ticketTypeId
              ),
              availableQuantity: {
                $gte: data.quantity,
              },
            },
          },
        },
        {
          $inc: {
            "ticketTypes.$.availableQuantity":
              -data.quantity,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!event) {
        throw new BookingError(
          "Event unavailable, unpublished, or insufficient tickets",
          409
        );
      }

      const ticket = event.ticketTypes.id(
        data.ticketTypeId
      );

      if (!ticket) {
        throw new BookingError(
          "Ticket type not found",
          404
        );
      }

      const totalAmount =
        ticket.price * data.quantity;

      if (!Number.isSafeInteger(totalAmount)) {
        throw new BookingError(
          "Booking amount exceeds the supported limit",
          400
        );
      }

      // Create booking in the same transaction.
      const bookings = await Booking.create(
        [
          {
            bookingReference,
            attendee: new mongoose.Types.ObjectId(
              actor.id
            ),
            event: event._id,
            ticketTypeId: ticket._id,
            eventTitle: event.title,
            ticketTypeName: ticket.name,
            quantity: data.quantity,
            unitPrice: ticket.price,
            totalAmount,
            status: BookingStatus.PENDING,
          },
        ],
        { session }
      );

      createdBooking = bookings[0];
    });

    if (!createdBooking) {
      throw new BookingError(
        "Unable to create booking",
        500
      );
    }

    return createdBooking;
  } finally {
    await session.endSession();
  }
};

// CONFIRM DEMO BOOKING
export const confirmBooking = async (
  bookingId: string,
  actor: BookingActor
) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw new BookingError("Invalid booking ID", 400);
  }

  const booking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      attendee: new mongoose.Types.ObjectId(actor.id),
      status: BookingStatus.PENDING,
    },
    {
      $set: {
        status: BookingStatus.CONFIRMED,
        confirmedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!booking) {
    throw new BookingError(
      "Booking not found, not owned by you, or cannot be confirmed",
      404
    );
  }

  return booking;
};

// GET MY BOOKINGS
export const getMyBookings = async (
  actor: BookingActor,
  pagination: BookingPagination
) => {
  const { page, limit } = pagination;

  const filter: Record<string, unknown> = {};

  if (actor.role === UserRole.ATTENDEE) {
    filter.attendee = actor.id;
  } else if (actor.role === UserRole.ORGANIZER) {
    const events = await Event.find({
      organizer: actor.id,
    }).select("_id");

    filter.event = {
      $in: events.map((event) => event._id),
    };
  }

  // Admin sees all bookings.
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate("attendee", "fullName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Booking.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

// GET SINGLE BOOKING
export const getBookingById = async (
  bookingId: string,
  actor: BookingActor
) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw new BookingError("Invalid booking ID", 400);
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw new BookingError("Booking not found", 404);
  }

  if (actor.role === UserRole.ADMIN) {
    return booking;
  }

  if (actor.role === UserRole.ATTENDEE) {
    if (booking.attendee.toString() !== actor.id) {
      throw new BookingError(
        "You cannot access another user's booking",
        403
      );
    }

    return booking;
  }

  if (actor.role === UserRole.ORGANIZER) {
    const event = await Event.findOne({
      _id: booking.event,
      organizer: actor.id,
    }).select("_id");

    if (!event) {
      throw new BookingError(
        "You cannot access this booking",
        403
      );
    }

    return booking;
  }

  throw new BookingError("Access denied", 403);
};

// CANCEL BOOKING AND RESTORE INVENTORY
export const cancelBooking = async (
  bookingId: string,
  actor: BookingActor
) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw new BookingError("Invalid booking ID", 400);
  }

  const session = await mongoose.startSession();

  try {
    let cancelledBooking:
      | InstanceType<typeof Booking>
      | null = null;

    await session.withTransaction(async () => {
      const booking = await Booking.findById(
        bookingId
      ).session(session);

      if (!booking) {
        throw new BookingError(
          "Booking not found",
          404
        );
      }

      // Only the attendee who booked or an admin
      // can cancel the booking.
      if (
        actor.role !== UserRole.ADMIN &&
        booking.attendee.toString() !== actor.id
      ) {
        throw new BookingError(
          "You cannot cancel another user's booking",
          403
        );
      }

      if (
        booking.status !== BookingStatus.PENDING &&
        booking.status !== BookingStatus.CONFIRMED
      ) {
        throw new BookingError(
          "This booking has already been cancelled",
          409
        );
      }

      const event = await Event.findById(
        booking.event
      ).session(session);

      if (!event || event.eventDate <= new Date()) {
        throw new BookingError(
          "Bookings for past or unavailable events cannot be cancelled",
          409
        );
      }

      const ticket = event.ticketTypes.id(
        booking.ticketTypeId
      );

      if (!ticket) {
        throw new BookingError(
          "Original ticket inventory is unavailable",
          409
        );
      }

      // Protect against restoring more tickets than
      // the original inventory can hold.
      if (
        ticket.availableQuantity + booking.quantity >
        ticket.totalQuantity
      ) {
        throw new BookingError(
          "Inventory integrity check failed",
          409
        );
      }

      // Change booking status exactly once.
      const updatedBooking =
        await Booking.findOneAndUpdate(
          {
            _id: bookingId,
            status: {
              $in: [
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED,
              ],
            },
          },
          {
            $set: {
              status: BookingStatus.CANCELLED,
              cancelledAt: new Date(),
            },
          },
          {
            new: true,
            session,
          }
        );

      if (!updatedBooking) {
        throw new BookingError(
          "Booking was already modified",
          409
        );
      }

      // Restore the exact quantity reserved by this booking.
      // The inventory snapshot prevents a stale update.
      const restoredEvent = await Event.findOneAndUpdate(
        {
          _id: event._id,
          ticketTypes: {
            $elemMatch: {
              _id: booking.ticketTypeId,
              availableQuantity: ticket.availableQuantity,
              totalQuantity: ticket.totalQuantity,
            },
          },
        },
        {
          $inc: {
            "ticketTypes.$.availableQuantity":
              booking.quantity,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!restoredEvent) {
        throw new BookingError(
          "Ticket inventory changed. Cancellation could not be completed",
          409
        );
      }

      cancelledBooking = updatedBooking;
    });

    if (!cancelledBooking) {
      throw new BookingError(
        "Unable to cancel booking",
        500
      );
    }

    return cancelledBooking;
  } finally {
    await session.endSession();
  }
};
