
import { Router } from "express";

import {
  getAll,
  getAllManaged,
  create,
  update,
  remove,
} from "../controllers/category.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import { UserRole } from "../models/User";

const router = Router();

// Public category discovery.
router.get("/", getAll);

// Admin category management.
// Keep /manage before /:categoryId.
router.get(
  "/manage",
  authenticate,
  authorize(UserRole.ADMIN),
  getAllManaged,
);

router.post(
  "/",
  authenticate,
  authorize(UserRole.ADMIN),
  create,
);

router.patch(
  "/:categoryId",
  authenticate,
  authorize(UserRole.ADMIN),
  update,
);

router.delete(
  "/:categoryId",
  authenticate,
  authorize(UserRole.ADMIN),
  remove,
);

export default router;
