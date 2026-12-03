
import mongoose from "mongoose";
import Event, { EventStatus } from "../models/Event";
import { UserRole } from "../models/User";
import Booking from "../models/Booking";
import {
  CreateTicketTypeInput,
  UpdateTicketTypeInput,
} from "../validators/ticket.validator";

export class TicketError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "TicketError";
  }
}

interface TicketActor {
  id: string;
  role: UserRole;
}

// Reusable event access filter.
const getEventAccessFilter = (actor: TicketActor) => {
  if (actor.role === UserRole.ADMIN) {
    return {};
  }

  return {
    organizer: new mongoose.Types.ObjectId(actor.id),
  };
};

// Validate IDs before database operations.
const validateIds = (
  eventId: string,
  ticketTypeId?: string
): void => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new TicketError("Invalid event ID", 400);
  }

  if (
    ticketTypeId &&
    !mongoose.isValidObjectId(ticketTypeId)
  ) {
    throw new TicketError("Invalid ticket type ID", 400);
  }
};

// Escape special characters in ticket names.
const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ADD TICKET TYPE
export const addTicketType = async (
  eventId: string,
  actor: TicketActor,
  data: CreateTicketTypeInput
) => {
  validateIds(eventId);

  const nameRegex = new RegExp(
    `^${escapeRegex(data.name.trim())}$`,
    "i"
  );

  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      ...getEventAccessFilter(actor),
      status: { $ne: EventStatus.CANCELLED },
      eventDate: { $gt: new Date() },

      // Prevent duplicate ticket category names.
      ticketTypes: {
        $not: {
          $elemMatch: {
            name: nameRegex,
          },
        },
      },
    },
    {
      $push: {
        ticketTypes: {
          name: data.name.trim(),
          description: data.description,
          price: data.price,
          totalQuantity: data.totalQuantity,
          availableQuantity: data.totalQuantity,
        },
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!event) {
    throw new TicketError(
      "Event not found, ticket name already exists, or event cannot be modified",
      409
    );
  }

  return event.ticketTypes[
    event.ticketTypes.length - 1
  ];
};

// GET TICKET TYPES FOR A PUBLIC EVENT
export const getPublicTicketTypes = async (
  eventId: string
) => {
  validateIds(eventId);

  const event = await Event.findOne({
    _id: eventId,
    status: EventStatus.PUBLISHED,
    eventDate: { $gt: new Date() },
  }).select("ticketTypes title eventDate");

  if (!event) {
    throw new TicketError("Event not found", 404);
  }

  return {
    eventId: event._id,
    eventTitle: event.title,
    eventDate: event.eventDate,
    ticketTypes: event.ticketTypes,
  };
};

// UPDATE TICKET PRICE OR CAPACITY
export const updateTicketType = async (
  eventId: string,
  ticketTypeId: string,
  actor: TicketActor,
  data: UpdateTicketTypeInput
) => {
  validateIds(eventId, ticketTypeId);

  const event = await Event.findOne({
    _id: eventId,
    ...getEventAccessFilter(actor),
    status: { $ne: EventStatus.CANCELLED },
    eventDate: { $gt: new Date() },
    "ticketTypes._id": ticketTypeId,
  });

  if (!event) {
    throw new TicketError(
      "Event or ticket type not found, or event cannot be modified",
      404
    );
  }

  const ticket = event.ticketTypes.id(ticketTypeId);

  if (!ticket) {
    throw new TicketError("Ticket type not found", 404);
  }

  const updateFields: Record<string, number> = {};

  if (data.price !== undefined) {
    updateFields["ticketTypes.$.price"] = data.price;
  }

  if (data.totalQuantity !== undefined) {
    const soldOrReserved =
      ticket.totalQuantity - ticket.availableQuantity;

    if (data.totalQuantity < soldOrReserved) {
      throw new TicketError(
        `Capacity cannot be reduced below ${soldOrReserved} reserved or sold tickets`,
        409
      );
    }

    const quantityDifference =
      data.totalQuantity - ticket.totalQuantity;

    updateFields["ticketTypes.$.totalQuantity"] =
      data.totalQuantity;

    updateFields["ticketTypes.$.availableQuantity"] =
      ticket.availableQuantity + quantityDifference;
  }

  const ticketFilter: Record<string, unknown> = {
    _id: ticketTypeId,
  };

  // Optimistic concurrency protection:
  // If another request changes inventory after our read,
  // this update will not overwrite that change.
  if (data.totalQuantity !== undefined) {
    ticketFilter.totalQuantity = ticket.totalQuantity;
    ticketFilter.availableQuantity =
      ticket.availableQuantity;
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      ...getEventAccessFilter(actor),
      status: { $ne: EventStatus.CANCELLED },
      eventDate: { $gt: new Date() },
      ticketTypes: {
        $elemMatch: ticketFilter,
      },
    },
    {
      $set: updateFields,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedEvent) {
    throw new TicketError(
      "Ticket inventory changed or the ticket is no longer available. Refresh and try again.",
      409
    );
  }

  const updatedTicket =
    updatedEvent.ticketTypes.id(ticketTypeId);

  if (!updatedTicket) {
    throw new TicketError("Ticket type not found", 404);
  }

  return updatedTicket;
};

// REMOVE TICKET TYPE
export const removeTicketType = async (
  eventId: string,
  ticketTypeId: string,
  actor: TicketActor
) => {
  validateIds(eventId, ticketTypeId);

  const event = await Event.findOne({
    _id: eventId,
    ...getEventAccessFilter(actor),
    status: { $ne: EventStatus.CANCELLED },
    eventDate: { $gt: new Date() },
    "ticketTypes._id": ticketTypeId,
  }).select("ticketTypes");

  if (!event) {
    throw new TicketError(
      "Event or ticket type not found",
      404
    );
  }

  const ticket = event.ticketTypes.id(ticketTypeId);

  if (!ticket) {
    throw new TicketError("Ticket type not found", 404);
  }

  if (ticket.availableQuantity !== ticket.totalQuantity) {
    throw new TicketError(
      "Tickets have already been reserved or sold and cannot be removed",
      409
    );
  }

  // Preserve inventory whenever bookings exist,
  // including cancelled booking history.
  const hasBookingHistory = await Booking.exists({
    event: event._id,
    ticketTypeId: new mongoose.Types.ObjectId(ticketTypeId),
  });

  if (hasBookingHistory) {
    throw new TicketError(
      "This ticket type has booking history and cannot be removed",
      409
    );
  }

  // Atomically remove only if no tickets are reserved or sold.
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      ...getEventAccessFilter(actor),
      status: { $ne: EventStatus.CANCELLED },
      eventDate: { $gt: new Date() },
      ticketTypes: {
        $elemMatch: {
          _id: ticketTypeId,
          totalQuantity: ticket.totalQuantity,
          availableQuantity: ticket.availableQuantity,
        },
      },
    },
    {
      $pull: {
        ticketTypes: {
          _id: new mongoose.Types.ObjectId(ticketTypeId),
        },
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedEvent) {
    throw new TicketError(
      "Ticket inventory changed or tickets have already been reserved. Refresh and try again.",
      409
    );
  }

  return true;
};
