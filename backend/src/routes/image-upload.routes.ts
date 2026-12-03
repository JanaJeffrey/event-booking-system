import { Router } from "express";
import { uploadEventImage } from "../controllers/image-upload.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorization.middleware";
import imageUpload from "../middleware/image-upload.middleware";
import { UserRole } from "../models/User";

const router = Router();

router.post(
  "/event-image",
  authenticate,
  authorize(UserRole.ADMIN, UserRole.ORGANIZER),
  imageUpload.single("image"),
  uploadEventImage
);

export default router;