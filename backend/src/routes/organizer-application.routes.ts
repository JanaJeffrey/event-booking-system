
import { Router } from "express";

import {
  getApplications,
  getApplicationById,
  reviewApplication,
} from "../controllers/organizer-application.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import { UserRole } from "../models/User";

const router = Router();

// All application review routes require authentication.
router.use(authenticate);

// Only Admins can access application management.
router.use(authorize(UserRole.ADMIN));

// Retrieve applications with pagination and status filtering.
router.get("/", getApplications);

// Retrieve one application.
router.get("/:applicationId", getApplicationById);

// Approve or reject an application.
router.patch("/:applicationId/review", reviewApplication);

export default router;
