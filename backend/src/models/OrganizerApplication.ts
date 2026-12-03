
import mongoose, { Document, Schema, Types } from "mongoose";

export enum OrganizerApplicationStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export interface IOrganizerApplication extends Document {
  applicant: Types.ObjectId;
  organizationName?: string;
  phone: string;
  website?: string;
  experience: string;
  reason: string;
  status: OrganizerApplicationStatus;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const organizerApplicationSchema =
  new Schema<IOrganizerApplication>(
    {
      applicant: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true,
      },

      organizationName: {
        type: String,
        trim: true,
        maxlength: 150,
      },

      phone: {
        type: String,
        trim: true,
        required: true,
        maxlength: 30,
      },

      website: {
        type: String,
        trim: true,
        maxlength: 255,
      },

      experience: {
        type: String,
        trim: true,
        required: true,
        maxlength: 2000,
      },

      reason: {
        type: String,
        trim: true,
        required: true,
        maxlength: 2000,
      },

      status: {
        type: String,
        enum: Object.values(OrganizerApplicationStatus),
        default: OrganizerApplicationStatus.PENDING,
        required: true,
      },

      reviewedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
      },

      reviewedAt: {
        type: Date,
      },

      rejectionReason: {
        type: String,
        trim: true,
        maxlength: 1000,
      },
    },
    {
      timestamps: true,
    }
  );

// Prevent an applicant from having multiple pending applications.
organizerApplicationSchema.index(
  { applicant: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: OrganizerApplicationStatus.PENDING,
    },
  }
);

// Support admin filtering and review queues.
organizerApplicationSchema.index({
  status: 1,
  createdAt: -1,
});

const OrganizerApplication =
  mongoose.models.OrganizerApplication ||
  mongoose.model<IOrganizerApplication>(
    "OrganizerApplication",
    organizerApplicationSchema
  );

export default OrganizerApplication;
