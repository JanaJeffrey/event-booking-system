
import { Request, Response } from "express";

import {
  getOrganizerApplications,
  getOrganizerApplicationById,
  reviewOrganizerApplication,
  getMyOrganizerApplication,
  OrganizerApplicationError,
} from "../services/organizer-application.service";

import {
  reviewOrganizerApplicationSchema,
} from "../validators/organizer-application.validator";

import {
  OrganizerApplicationStatus,
} from "../models/OrganizerApplication";

import { z } from "zod";

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.nativeEnum(OrganizerApplicationStatus).optional(),
});

const handleError = (res: Response, error: unknown) => {
  if (error instanceof OrganizerApplicationError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Unable to process organizer application request",
  });
};

/**
 * Get the authenticated user's latest organizer application.
 */
export const getMyApplication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const application = await getMyOrganizerApplication(
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Organizer application retrieved successfully",
      data: { application },
    });
  } catch (error) {
    handleError(res, error);
  }
};

/**
 * Get organizer applications for Admin review.
 */
export const getApplications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = paginationSchema.safeParse(req.query);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid application filters",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await getOrganizerApplications(
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Organizer applications retrieved successfully",
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
};

/**
 * Get one application for Admin review.
 */
export const getApplicationById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const applicationId = req.params.applicationId;

    if (typeof applicationId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
      return;
    }

    const application = await getOrganizerApplicationById(
      applicationId
    );

    res.status(200).json({
      success: true,
      message: "Organizer application retrieved successfully",
      data: { application },
    });
  } catch (error) {
    handleError(res, error);
  }
};

/**
 * Approve or reject an organizer application.
 */
export const reviewApplication = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const parsed = reviewOrganizerApplicationSchema.safeParse(
      req.body
    );

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const applicationId = req.params.applicationId;

    if (typeof applicationId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
      return;
    }

    const application = await reviewOrganizerApplication(
      applicationId,
      req.user.id,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message:
        parsed.data.action === "APPROVE"
          ? "Organizer application approved successfully"
          : "Organizer application rejected successfully",
      data: { application },
    });
  } catch (error) {
    handleError(res, error);
  }
};
