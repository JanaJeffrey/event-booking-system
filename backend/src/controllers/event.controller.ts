
import { Request, Response } from "express";
import {
  createEvent,
  getPublishedEvents,
  getPublishedEventById,
  getManagedEvents,
  updateEvent,
  publishEvent,
  unpublishEvent,
  deleteEvent,
  EventError,
} from "../services/event.service";

import {
  createEventSchema,
  updateEventSchema,
  getEventsQuerySchema,
} from "../validators/event.validator";

const getEventId = (req: Request): string | null => {
  const eventId = req.params.eventId;

  return typeof eventId === "string"
    ? eventId
    : null;
};

const handleError = (res: Response, error: unknown) => {
  if (error instanceof EventError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Event controller error:", error);

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred",
  });
};

// CREATE EVENT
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

    const parsed = createEventSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const event = await createEvent(
      parsed.data,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: { event },
    });
  } catch (error) {
    handleError(res, error);
  }
};

// GET ALL PUBLIC EVENTS
export const getAll = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = getEventsQuerySchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await getPublishedEvents(parsed.data);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// GET SINGLE PUBLIC EVENT
export const getOne = async (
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

    const event = await getPublishedEventById(eventId);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: { event },
    });
  } catch (error) {
    handleError(res, error);
  }
};

// GET MANAGED EVENTS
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

    const parsed = getEventsQuerySchema.safeParse(
      req.query
    );

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await getManagedEvents(
      req.user,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Managed events retrieved successfully",
      data: result,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// UPDATE EVENT
export const update = async (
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

    const parsed = updateEventSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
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

    const event = await updateEvent(
      eventId,
      req.user,
      parsed.data
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: { event },
    });
  } catch (error) {
    handleError(res, error);
  }
};

// PUBLISH EVENT
export const publish = async (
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

    const event = await publishEvent(
      eventId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Event published successfully",
      data: { event },
    });
  } catch (error) {
    handleError(res, error);
  }
};

// UNPUBLISH EVENT
export const unpublish = async (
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

    const event = await unpublishEvent(
      eventId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Event unpublished successfully",
      data: { event },
    });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE EVENT
export const remove = async (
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

    await deleteEvent(
      eventId,
      req.user
    );

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
};
