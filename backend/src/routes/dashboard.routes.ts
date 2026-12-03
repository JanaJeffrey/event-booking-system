import { Router } from "express";
import { getDashboard } from "../controllers/dashboard.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import { UserRole } from "../models/User";

const router = Router();

// Every dashboard request requires authentication.
router.use(authenticate);

// Admin, organizer and attendee dashboards.
router.get(
  "/",
  authorize(
    UserRole.ADMIN,
    UserRole.ORGANIZER,
    UserRole.ATTENDEE,
  ),
  getDashboard,
);

export default router;
