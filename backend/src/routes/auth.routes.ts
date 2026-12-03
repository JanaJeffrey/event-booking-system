
import { Router } from "express";
import {
  register,
  login,
  getCurrentUser,
  logout,
  updateProfile,
  changePassword,
  deactivateAccount,
} from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", authenticate, getCurrentUser);
router.patch("/profile", authenticate, updateProfile);
router.patch("/password", authenticate, changePassword);
router.post("/deactivate", authenticate, deactivateAccount);

// Clears the authentication cookie
router.post("/logout", logout);

export default router;
