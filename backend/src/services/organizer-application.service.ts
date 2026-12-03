
import mongoose from "mongoose";

import User, {
  UserRole,
  UserStatus,
} from "../models/User";

import OrganizerApplication, {
  OrganizerApplicationStatus,
} from "../models/OrganizerApplication";

import type {
  ReviewOrganizerApplicationInput,
} from "../validators/organizer-application.validator";

export class OrganizerApplicationError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "OrganizerApplicationError";
  }
}

/**
 * Retrieve the latest application belonging to a user.
 */
export const getMyOrganizerApplication = async (
  applicantId: string
) => {
  if (!mongoose.isValidObjectId(applicantId)) {
    throw new OrganizerApplicationError(
      "Invalid user account",
      400
    );
  }

  return OrganizerApplication.findOne({
    applicant: applicantId,
  }).sort({ createdAt: -1 });
};

/**
 * Retrieve organizer applications for Admin review.
 */
export const getOrganizerApplications = async (options: {
  page: number;
  limit: number;
  status?: OrganizerApplicationStatus;
}) => {
  const { page, limit, status } = options;

  const filter = status ? { status } : {};

  const [applications, total] = await Promise.all([
    OrganizerApplication.find(filter)
      .populate("applicant", "fullName email role status createdAt")
      .populate("reviewedBy", "fullName email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    OrganizerApplication.countDocuments(filter),
  ]);

  return {
    applications,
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

/**
 * Retrieve one organizer application for Admin review.
 */
export const getOrganizerApplicationById = async (
  applicationId: string
) => {
  if (!mongoose.isValidObjectId(applicationId)) {
    throw new OrganizerApplicationError(
      "Invalid application ID",
      400
    );
  }

  const application = await OrganizerApplication.findById(
    applicationId
  )
    .populate("applicant", "fullName email role status createdAt")
    .populate("reviewedBy", "fullName email");

  if (!application) {
    throw new OrganizerApplicationError(
      "Organizer application not found",
      404
    );
  }

  return application;
};

/**
 * Approve or reject an organizer application.
 */
export const reviewOrganizerApplication = async (
  applicationId: string,
  adminId: string,
  data: ReviewOrganizerApplicationInput
) => {
  if (!mongoose.isValidObjectId(applicationId)) {
    throw new OrganizerApplicationError(
      "Invalid application ID",
      400
    );
  }

  if (!mongoose.isValidObjectId(adminId)) {
    throw new OrganizerApplicationError(
      "Invalid administrator account",
      400
    );
  }

  const session = await mongoose.startSession();

  try {
    let reviewedApplicationId: string | null = null;

    await session.withTransaction(async () => {
      const application = await OrganizerApplication.findById(
        applicationId
      ).session(session);

      if (!application) {
        throw new OrganizerApplicationError(
          "Organizer application not found",
          404
        );
      }

      if (
        application.status !==
        OrganizerApplicationStatus.PENDING
      ) {
        throw new OrganizerApplicationError(
          "This application has already been reviewed",
          409
        );
      }

      const applicant = await User.findById(
        application.applicant
      ).session(session);

      if (!applicant) {
        throw new OrganizerApplicationError(
          "Applicant account not found",
          404
        );
      }

      if (
        applicant.role !== UserRole.ORGANIZER_APPLICANT ||
        applicant.status !== UserStatus.PENDING_APPROVAL
      ) {
        throw new OrganizerApplicationError(
          "Applicant account is not awaiting organizer approval",
          409
        );
      }

      if (data.action === "APPROVE") {
        applicant.role = UserRole.ORGANIZER;
        applicant.status = UserStatus.ACTIVE;

        await applicant.save({ session });

        application.status =
          OrganizerApplicationStatus.APPROVED;

        application.rejectionReason = undefined;
      } else {
        // A rejected applicant receives normal attendee access.
        // They are not granted organizer privileges.
        applicant.role = UserRole.ATTENDEE;
        applicant.status = UserStatus.ACTIVE;

        await applicant.save({ session });

        application.status =
          OrganizerApplicationStatus.REJECTED;

        application.rejectionReason =
          data.rejectionReason;
      }

      application.reviewedBy = new mongoose.Types.ObjectId(
        adminId
      );

      application.reviewedAt = new Date();

      await application.save({ session });

      reviewedApplicationId = application._id.toString();
    });

    if (!reviewedApplicationId) {
      throw new OrganizerApplicationError(
        "Unable to complete application review",
        500
      );
    }

    return await OrganizerApplication.findById(
      reviewedApplicationId
    )
      .populate("applicant", "fullName email role status createdAt")
      .populate("reviewedBy", "fullName email");
  } finally {
    await session.endSession();
  }
};
