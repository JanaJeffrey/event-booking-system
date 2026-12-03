
import mongoose, {
  Schema,
  Document,
  Model,
  Types,
} from "mongoose";

export enum EventStatus {
  DRAFT = "DRAFT",
  PUBLISHED = "PUBLISHED",
  UNPUBLISHED = "UNPUBLISHED",
  CANCELLED = "CANCELLED",
}

export interface ITicketType {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  price: number;
  totalQuantity: number;
  availableQuantity: number;
}

export interface IEvent extends Document {
  title: string;
  description: string;
  organizer: Types.ObjectId;
  venue: string;
  eventDate: Date;
  category: Types.ObjectId;
  imageUrl?: string;
  ticketTypes: Types.DocumentArray<ITicketType>;
  status: EventStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ticketTypeSchema = new Schema<ITicketType>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    totalQuantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Ticket quantity must be a whole number",
      },
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Available quantity must be a whole number",
      },
    },
  },
  { _id: true },
);

const eventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    organizer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    eventDate: {
      type: Date,
      required: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    ticketTypes: {
      type: [ticketTypeSchema],
      required: true,
      validate: {
        validator: (tickets: ITicketType[]) =>
          tickets.length > 0,
        message: "An event must have at least one ticket type",
      },
    },
    status: {
      type: String,
      enum: Object.values(EventStatus),
      default: EventStatus.DRAFT,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

eventSchema.path("ticketTypes").validate(
  (tickets: ITicketType[]) => {
    const names = tickets.map((ticket) =>
      ticket.name.trim().toLowerCase(),
    );

    return names.length === new Set(names).size;
  },
  "Ticket type names must be unique within an event",
);

eventSchema.pre("validate", function () {
  for (const ticket of this.ticketTypes) {
    if (ticket.availableQuantity > ticket.totalQuantity) {
      this.invalidate(
        "ticketTypes",
        "Available quantity cannot exceed total quantity",
      );
      break;
    }
  }
});

eventSchema.index({ status: 1, eventDate: 1 });
eventSchema.index({ category: 1, eventDate: 1 });
eventSchema.index({ organizer: 1, status: 1, eventDate: 1 });

const Event: Model<IEvent> =
  mongoose.models.Event ||
  mongoose.model<IEvent>("Event", eventSchema);

export default Event;
