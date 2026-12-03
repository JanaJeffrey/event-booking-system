
import { Router } from "express";

import {
  create,
  confirm,
  getMine,
  getOne,
  cancel,
} from "../controllers/booking.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import { UserRole } from "../models/User";

const router = Router();

// All booking routes require authentication.
router.use(authenticate);

// Create booking: attendees only.
router.post(
  "/",
  authorize(UserRole.ATTENDEE),
  create
);

// Register this before /:bookingId.
router.get(
  "/my",
  authorize(
    UserRole.ATTENDEE,
    UserRole.ORGANIZER,
    UserRole.ADMIN
  ),
  getMine
);

// Confirm demo booking: attendee only.
router.post(
  "/:bookingId/confirm",
  authorize(UserRole.ATTENDEE),
  confirm
);

// Cancel booking: attendee or admin.
router.post(
  "/:bookingId/cancel",
  authorize(
    UserRole.ATTENDEE,
    UserRole.ADMIN
  ),
  cancel
);

// Get individual booking.
router.get(
  "/:bookingId",
  authorize(
    UserRole.ATTENDEE,
    UserRole.ORGANIZER,
    UserRole.ADMIN
  ),
  getOne
);

export default router;
