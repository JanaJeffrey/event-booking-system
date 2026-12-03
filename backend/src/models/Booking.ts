
import mongoose, {
  Schema,
  Document,
  Model,
  Types,
} from "mongoose";

export enum BookingStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
}

export interface IBooking extends Document {
  bookingReference: string;
  attendee: Types.ObjectId;
  event: Types.ObjectId;
  ticketTypeId: Types.ObjectId;
  eventTitle: string;
  ticketTypeName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: BookingStatus;
  confirmedAt?: Date;
  cancelledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    attendee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
      immutable: true,
    },

    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
      immutable: true,
    },

    ticketTypeId: {
      type: Schema.Types.ObjectId,
      required: true,
      immutable: true,
    },

    // Historical snapshots: preserve what was booked.
    eventTitle: {
      type: String,
      required: true,
      immutable: true,
    },

    ticketTypeName: {
      type: String,
      required: true,
      immutable: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Booking quantity must be a whole number",
      },
      immutable: true,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,
    },

    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.PENDING,
      required: true,
    },

    confirmedAt: {
      type: Date,
    },

    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index(
  { bookingReference: 1 },
  { unique: true }
);

bookingSchema.index({ attendee: 1, createdAt: -1 });
bookingSchema.index({ event: 1, status: 1 });
bookingSchema.index({ status: 1, createdAt: -1 });

const Booking: Model<IBooking> =
  mongoose.models.Booking ||
  mongoose.model<IBooking>("Booking", bookingSchema);

export default Booking;




