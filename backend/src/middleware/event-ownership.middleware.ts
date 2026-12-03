
import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Event from "../models/Event";
import { UserRole } from "../models/User";

export const verifyEventOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const eventId = req.params.eventId || req.params.id;

    if (!eventId || !mongoose.isValidObjectId(eventId)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const event = await Event.findById(eventId).select(
      "organizer"
    );

    if (!event) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    // Admins can manage events belonging to any organizer.
    if (req.user.role === UserRole.ADMIN) {
      next();
      return;
    }

    // Organizers can only manage their own events.
    if (event.organizer.toString() !== req.user.id) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to manage this event",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("Event ownership verification failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify event ownership",
    });
  }
};
