
import { Router } from "express";

import {
  create,
  getAll,
  getOne,
  getMine,
  update,
  publish,
  unpublish,
  remove,
} from "../controllers/event.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import { verifyEventOwnership } from "../middleware/event-ownership.middleware";
import { UserRole } from "../models/User";

const router = Router();

// Public event discovery
router.get("/", getAll);

// IMPORTANT: Register /my-events before /:eventId.
router.get(
  "/my-events",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  getMine
);

// Create event
router.post(
  "/",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  create
);

// Public event details
router.get("/:eventId", getOne);

// Update event
router.patch(
  "/:eventId",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  update
);

// Publish event
router.patch(
  "/:eventId/publish",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  publish
);

// Unpublish event
router.patch(
  "/:eventId/unpublish",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  unpublish
);

// Delete event
router.delete(
  "/:eventId",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  remove
);

export default router;
