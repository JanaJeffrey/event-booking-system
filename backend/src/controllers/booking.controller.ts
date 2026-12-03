
import { Request, Response } from "express";

import {
  createBooking,
  confirmBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  BookingError,
} from "../services/booking.service";

import {
  createBookingSchema,
} from "../validators/booking.validator";

import { z } from "zod";

const bookingPaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const getBookingId = (req: Request): string | null => {
  const id = req.params.bookingId;

  return typeof id === "string" ? id : null;
};

const handleBookingError = (
  res: Response,
  error: unknown
) => {
  if (error instanceof BookingError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Booking controller error:", error);

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred",
  });
};

// CREATE BOOKING
export const create = async (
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

    const parsed = createBookingSchema.safeParse(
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

    const booking = await createBooking(
      req.user,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully. Awaiting demo confirmation.",
      data: { booking },
    });
  } catch (error) {
    handleBookingError(res, error);
  }
};

// CONFIRM DEMO BOOKING
export const confirm = async (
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

    const bookingId = getBookingId(req);

    if (!bookingId) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await confirmBooking(
      bookingId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Demo booking confirmed successfully",
      data: { booking },
    });
  } catch (error) {
    handleBookingError(res, error);
  }
};

// GET MY BOOKINGS
export const getMine = async (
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

    const parsed = bookingPaginationSchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await getMyBookings(
      req.user,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    handleBookingError(res, error);
  }
};

// GET SINGLE BOOKING
export const getOne = async (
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

    const bookingId = getBookingId(req);

    if (!bookingId) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await getBookingById(
      bookingId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: { booking },
    });
  } catch (error) {
    handleBookingError(res, error);
  }
};

// CANCEL BOOKING
export const cancel = async (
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

    const bookingId = getBookingId(req);

    if (!bookingId) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const booking = await cancelBooking(
      bookingId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled and ticket inventory restored",
      data: { booking },
    });
  } catch (error) {
    handleBookingError(res, error);
  }
};
