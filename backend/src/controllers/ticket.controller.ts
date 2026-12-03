
import { Request, Response } from "express";

import {
  addTicketType,
  getPublicTicketTypes,
  updateTicketType,
  removeTicketType,
  TicketError,
} from "../services/ticket.service";

import {
  createTicketTypeSchema,
  updateTicketTypeSchema,
} from "../validators/ticket.validator";

const getEventId = (req: Request): string | null => {
  const id = req.params.eventId;
  return typeof id === "string" ? id : null;
};

const getTicketTypeId = (req: Request): string | null => {
  const id = req.params.ticketTypeId;
  return typeof id === "string" ? id : null;
};

const handleTicketError = (
  res: Response,
  error: unknown
) => {
  if (error instanceof TicketError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Ticket controller error:", error);

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred",
  });
};

// ADD TICKET TYPE
export const createTicket = async (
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

    const eventId = getEventId(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const parsed = createTicketTypeSchema.safeParse(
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

    const ticket = await addTicketType(
      eventId,
      req.user,
      parsed.data
    );

    res.status(201).json({
      success: true,
      message: "Ticket type created successfully",
      data: { ticket },
    });
  } catch (error) {
    handleTicketError(res, error);
  }
};

// GET PUBLIC TICKET TYPES
export const getTickets = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const eventId = getEventId(req);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const result = await getPublicTicketTypes(eventId);

    res.status(200).json({
      success: true,
      message: "Ticket types retrieved successfully",
      data: result,
    });
  } catch (error) {
    handleTicketError(res, error);
  }
};

// UPDATE TICKET TYPE
export const updateTicket = async (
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

    const eventId = getEventId(req);
    const ticketTypeId = getTicketTypeId(req);

    if (!eventId || !ticketTypeId) {
      res.status(400).json({
        success: false,
        message: "Invalid event or ticket type ID",
      });
      return;
    }

    const parsed = updateTicketTypeSchema.safeParse(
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

    const ticket = await updateTicketType(
      eventId,
      ticketTypeId,
      req.user,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Ticket type updated successfully",
      data: { ticket },
    });
  } catch (error) {
    handleTicketError(res, error);
  }
};

// DELETE TICKET TYPE
export const deleteTicket = async (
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

    const eventId = getEventId(req);
    const ticketTypeId = getTicketTypeId(req);

    if (!eventId || !ticketTypeId) {
      res.status(400).json({
        success: false,
        message: "Invalid event or ticket type ID",
      });
      return;
    }

    await removeTicketType(
      eventId,
      ticketTypeId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Ticket type removed successfully",
    });
  } catch (error) {
    handleTicketError(res, error);
  }
};
