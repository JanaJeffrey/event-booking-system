
import mongoose, { QueryFilter } from "mongoose";
import Event, {
  EventStatus,
  IEvent,
} from "../models/Event";
import Category from "../models/Category";
import Booking from "../models/Booking";
import { BookingStatus } from "../models/Booking";
import { UserRole } from "../models/User";
import {
  CreateEventInput,
  UpdateEventInput,
  GetEventsQuery,
} from "../validators/event.validator";

export class EventError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "EventError";
  }
}

interface EventActor {
  id: string;
  role: UserRole;
}

const buildEventAccessFilter = (
  actor: EventActor
): QueryFilter<IEvent> => {
  if (actor.role === UserRole.ADMIN) {
    return {};
  }

  return { organizer: actor.id };
};

const resolveActiveCategory = async (categoryId: string) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new EventError("Invalid category ID", 400);
  }

  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  }).select("_id");

  if (!category) {
    throw new EventError(
      "Selected category does not exist or is inactive",
      400
    );
  }

  return category._id;
};

// CREATE EVENT
export const createEvent = async (
  data: CreateEventInput,
  organizerId: string
) => {
  const categoryId = await resolveActiveCategory(data.category);

  const event = await Event.create({
    title: data.title,
    description: data.description,
    organizer: new mongoose.Types.ObjectId(organizerId),
    venue: data.venue,
    eventDate: data.eventDate,
    category: categoryId,
    imageUrl: data.imageUrl || undefined,
    ticketTypes: data.ticketTypes.map((ticket) => ({
      ...ticket,
      availableQuantity: ticket.totalQuantity,
    })),
    status: EventStatus.DRAFT,
  });

  return event.populate("category", "name slug imageUrl");
};

// GET PUBLISHED EVENTS WITH SEARCH AND PAGINATION
export const getPublishedEvents = async (
  query: GetEventsQuery
) => {
  const {
    search,
    category,
    dateFrom,
    dateTo,
    page,
    limit,
    sort,
  } = query;

  const filter: QueryFilter<IEvent> = {
    status: EventStatus.PUBLISHED,
    eventDate: { $gt: new Date() },
  };

  if (category) {
    if (!mongoose.isValidObjectId(category)) {
      throw new EventError("Invalid category ID", 400);
    }

    filter.category = new mongoose.Types.ObjectId(category);
  }

  if (search) {
    const searchRegex = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { venue: searchRegex },
    ];
  }

  if (dateFrom || dateTo) {
    filter.eventDate = {
      $gt: new Date(),
      ...(dateFrom && { $gte: new Date(dateFrom) }),
      ...(dateTo && { $lte: new Date(dateTo) }),
    };
  }

  const sortOptions = {
    date_asc: { eventDate: 1 },
    date_desc: { eventDate: -1 },
    newest: { createdAt: -1 },
  } as const;

  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .select("-__v")
      .sort(sortOptions[sort])
      .skip(skip)
      .limit(limit)
      .populate("organizer", "fullName")
      .populate("category", "name slug imageUrl"),

    Event.countDocuments(filter),
  ]);

  return {
    events,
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

// GET SINGLE PUBLISHED EVENT
export const getPublishedEventById = async (
  eventId: string
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new EventError("Invalid event ID", 400);
  }

  const event = await Event.findOne({
    _id: eventId,
    status: EventStatus.PUBLISHED,
    eventDate: { $gt: new Date() },
  })
    .select("-__v")
    .populate("organizer", "fullName")
    .populate("category", "name slug imageUrl");

  if (!event) {
    throw new EventError("Event not found", 404);
  }

  return event;
};

// GET ORGANIZER'S OWN EVENTS OR ALL EVENTS FOR ADMIN
export const getManagedEvents = async (
  actor: EventActor,
  query: GetEventsQuery
) => {
  const filter: QueryFilter<IEvent> = {
    ...buildEventAccessFilter(actor),
  };

  if (query.category) {
    if (!mongoose.isValidObjectId(query.category)) {
      throw new EventError("Invalid category ID", 400);
    }

    filter.category = new mongoose.Types.ObjectId(query.category);
  }

  if (query.search) {
    const searchRegex = new RegExp(
      escapeRegex(query.search),
      "i"
    );

    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { venue: searchRegex },
    ];
  }

  if (query.dateFrom || query.dateTo) {
    filter.eventDate = {
      ...(query.dateFrom && {
        $gte: new Date(query.dateFrom),
      }),
      ...(query.dateTo && {
        $lte: new Date(query.dateTo),
      }),
    };
  }

  if (query.status) {
    filter.status = EventStatus[query.status];
  }

  const sortOptions = {
    date_asc: { eventDate: 1 },
    date_desc: { eventDate: -1 },
    newest: { createdAt: -1 },
  } as const;

  const skip = (query.page - 1) * query.limit;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .select("-__v")
      .sort(sortOptions[query.sort])
      .skip(skip)
      .limit(query.limit)
      .populate("organizer", "fullName")
      .populate("category", "name slug imageUrl"),

    Event.countDocuments(filter),
  ]);

  return {
    events,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
      hasNextPage: query.page * query.limit < total,
      hasPreviousPage: query.page > 1,
    },
  };
};

const reconcileTicketTypes = async (
  event: InstanceType<typeof Event>,
  incomingTickets: NonNullable<UpdateEventInput["ticketTypes"]>,
  session: mongoose.ClientSession
): Promise<void> => {
  const existingTickets = [...event.ticketTypes];

  const incomingIds = new Set(
    incomingTickets
      .map((ticket) => ticket.id)
      .filter((id): id is string => Boolean(id))
  );

  // Reject IDs that do not belong to this event.
  for (const incoming of incomingTickets) {
    if (!incoming.id) continue;

    const existing = event.ticketTypes.id(incoming.id);

    if (!existing) {
      throw new EventError(
        "One or more ticket types do not belong to this event",
        400
      );
    }
  }

  // Check every ticket that is being removed.
  for (const existing of existingTickets) {
    const existingId = existing._id.toString();

    if (incomingIds.has(existingId)) continue;

    const hasBookingHistory = await Booking.exists({
      event: event._id,
      ticketTypeId: existing._id,
    }).session(session);

    if (hasBookingHistory) {
      throw new EventError(
        `Ticket type "${existing.name}" cannot be removed because bookings already reference it`,
        409
      );
    }

    event.ticketTypes.pull(existing._id);
  }

  // Update existing tickets or add new ones.
  for (const incoming of incomingTickets) {
    if (incoming.id) {
      const existing = event.ticketTypes.id(incoming.id);

      if (!existing) {
        throw new EventError(
          "Ticket type could not be found",
          409
        );
      }

      // Tickets already committed to bookings cannot be removed
      // by reducing the total inventory.
      const committedQuantity =
        existing.totalQuantity - existing.availableQuantity;

      if (incoming.totalQuantity < committedQuantity) {
        throw new EventError(
          `Ticket type "${existing.name}" cannot have its quantity reduced below ${committedQuantity} committed tickets`,
          409
        );
      }

      // Preserve committed inventory while adjusting availability.
      const newAvailableQuantity =
        incoming.totalQuantity - committedQuantity;

      existing.name = incoming.name;
      existing.description = incoming.description;
      existing.price = incoming.price;
      existing.totalQuantity = incoming.totalQuantity;
      existing.availableQuantity = newAvailableQuantity;
    } else {
      // New ticket types begin with all their tickets available.
      event.ticketTypes.push({
        _id: new mongoose.Types.ObjectId(),
        name: incoming.name,
        description: incoming.description,
        price: incoming.price,
        totalQuantity: incoming.totalQuantity,
        availableQuantity: incoming.totalQuantity,
      });
    }
  }
};

// UPDATE EVENT DETAILS
export const updateEvent = async (
  eventId: string,
  actor: EventActor,
  data: UpdateEventInput
) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new EventError("Invalid event ID", 400);
  }

  const session = await mongoose.startSession();

  try {
    let updatedEvent: InstanceType<typeof Event> | null = null;

    await session.withTransaction(async () => {
      const event = await Event.findOne({
        _id: eventId,
        ...buildEventAccessFilter(actor),
        status: {
          $in: [
            EventStatus.DRAFT,
            EventStatus.PUBLISHED,
            EventStatus.UNPUBLISHED,
          ],
        },
      }).session(session);

      if (!event) {
        throw new EventError(
          "Event not found or cannot be updated",
          404
        );
      }

      const {
        ticketTypes,
        imageUrl,
        category,
        ...eventDetails
      } = data;

      Object.assign(event, eventDetails);

      if (category !== undefined) {
        event.category = await resolveActiveCategory(category);
      }

      // An empty image URL means remove the current image.
      if (imageUrl !== undefined) {
        event.imageUrl = imageUrl || undefined;
      }

      // Only reconcile tickets when the client explicitly
      // submits a ticketTypes array.
      if (ticketTypes !== undefined) {
        await reconcileTicketTypes(
          event,
          ticketTypes,
          session
        );
      }

      await event.save({ session });

      updatedEvent = event;
    });

    if (!updatedEvent) {
      throw new EventError(
        "Unable to update event",
        500
      );
    }

    const updatedEventId =
      (updatedEvent as IEvent)._id;

    return Event.findById(updatedEventId)
      .populate("organizer", "fullName")
      .populate("category", "name slug imageUrl");
  } finally {
    await session.endSession();
  }
};

// PUBLISH EVENT
export const publishEvent = async (
  eventId: string,
  actor: EventActor
) => {
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      ...buildEventAccessFilter(actor),
      status: {
        $in: [
          EventStatus.DRAFT,
          EventStatus.UNPUBLISHED,
        ],
      },
      eventDate: { $gt: new Date() },
    },
    {
      $set: { status: EventStatus.PUBLISHED },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("organizer", "fullName")
    .populate("category", "name slug imageUrl");

  if (!event) {
    throw new EventError(
      "Event not found, already published, cancelled, or its date has passed",
      400
    );
  }

  return event;
};

// UNPUBLISH EVENT
export const unpublishEvent = async (
  eventId: string,
  actor: EventActor
) => {
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      ...buildEventAccessFilter(actor),
      status: EventStatus.PUBLISHED,
    },
    {
      $set: { status: EventStatus.UNPUBLISHED },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .populate("organizer", "fullName")
    .populate("category", "name slug imageUrl");

  if (!event) {
    throw new EventError(
      "Event not found or is not currently published",
      404
    );
  }

  return event;
};

// DELETE EVENT
export const deleteEvent = async (
  eventId: string,
  actor: EventActor
) => {
  const existingEvent = await Event.findOne({
    _id: eventId,
    ...buildEventAccessFilter(actor),
  });

  if (!existingEvent) {
    throw new EventError("Event not found", 404);
  }

  const existingBookings = await Booking.exists({
    event: existingEvent._id,
    status: {
      $in: [
        BookingStatus.PENDING,
        BookingStatus.CONFIRMED,
      ],
    },
  });

  if (existingBookings) {
    throw new EventError(
      "This event has active bookings and cannot be deleted",
      409
    );
  }

  await existingEvent.deleteOne();

  return true;
};

// Escape special regex characters in search input.
const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
