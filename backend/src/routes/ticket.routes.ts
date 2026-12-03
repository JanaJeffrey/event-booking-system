
import { Router } from "express";

import {
  createTicket,
  getTickets,
  updateTicket,
  deleteTicket,
} from "../controllers/ticket.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import { verifyEventOwnership } from "../middleware/event-ownership.middleware";
import { UserRole } from "../models/User";

const router = Router();

// Public ticket information for published events.
router.get("/:eventId/tickets", getTickets);

// Add ticket category.
router.post(
  "/:eventId/tickets",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  createTicket
);

// Update ticket price or capacity.
router.patch(
  "/:eventId/tickets/:ticketTypeId",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  updateTicket
);

// Remove ticket category.
router.delete(
  "/:eventId/tickets/:ticketTypeId",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  verifyEventOwnership,
  deleteTicket
);

export default router;
