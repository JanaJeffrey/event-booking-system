
import { z } from "zod";

const categoryIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid category ID");

const ticketTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ticket name must contain at least 2 characters")
    .max(80),

  description: z
    .string()
    .trim()
    .max(500)
    .optional(),

  price: z
    .number()
    .finite()
    .int("Ticket price must be a whole number")
    .min(0, "Ticket price cannot be negative"),

  totalQuantity: z
    .number()
    .int("Ticket quantity must be a whole number")
    .min(1, "At least one ticket is required"),
});

export const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3)
    .max(150),

  description: z
    .string()
    .trim()
    .min(10)
    .max(5000),

  venue: z
    .string()
    .trim()
    .min(2)
    .max(200),

  eventDate: z
    .string()
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .refine(
      (value) => value.getTime() > Date.now(),
      "Event date must be in the future"
    ),

  category: categoryIdSchema,

  imageUrl: z
    .string()
    .url()
    .optional()
    .or(z.literal("")),

  ticketTypes: z
    .array(ticketTypeSchema)
    .min(1, "At least one ticket type is required")
    .max(20),
});

const updateTicketTypeSchema = z.object({
  id: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid ticket type ID")
    .optional(),

  name: z
    .string()
    .trim()
    .min(2, "Ticket name must contain at least 2 characters")
    .max(80),

  description: z
    .string()
    .trim()
    .max(500)
    .optional(),

  price: z
    .number()
    .finite()
    .int("Ticket price must be a whole number")
    .min(0, "Ticket price cannot be negative"),

  totalQuantity: z
    .number()
    .int("Ticket quantity must be a whole number")
    .min(1, "At least one ticket is required"),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(3).max(150).optional(),

    description: z.string().trim().min(10).max(5000).optional(),

    venue: z.string().trim().min(2).max(200).optional(),

    eventDate: z
      .string()
      .datetime({ offset: true })
      .transform((value) => new Date(value))
      .refine(
        (value) => value.getTime() > Date.now(),
        "Event date must be in the future"
      )
      .optional(),

    category: categoryIdSchema.optional(),

    imageUrl: z.string().url().optional().or(z.literal("")),

    ticketTypes: z
      .array(updateTicketTypeSchema)
      .min(1, "An event must have at least one ticket type")
      .max(20)
      .optional(),
  })
  .strict()
  .superRefine((data, context) => {
    if (Object.keys(data).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide at least one field to update",
      });
    }

    if (!data.ticketTypes) return;

    const names = data.ticketTypes.map((ticket) =>
      ticket.name.trim().toLowerCase()
    );

    if (names.length !== new Set(names).size) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ticketTypes"],
        message: "Ticket type names must be unique",
      });
    }

    const ids = data.ticketTypes
      .map((ticket) => ticket.id)
      .filter((id): id is string => Boolean(id));

    if (ids.length !== new Set(ids).size) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ticketTypes"],
        message: "A ticket type cannot be included more than once",
      });
    }
  });

export const getEventsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  category: categoryIdSchema.optional(),

  dateFrom: z
    .string()
    .datetime({ offset: true })
    .optional(),

  dateTo: z
    .string()
    .datetime({ offset: true })
    .optional(),

  status: z.enum([
    "DRAFT",
    "PUBLISHED",
    "UNPUBLISHED",
    "CANCELLED",
  ]).optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),

  sort: z.enum(["date_asc", "date_desc", "newest"]).default("date_asc"),
}).refine(
  (data) =>
    !data.dateFrom ||
    !data.dateTo ||
    new Date(data.dateFrom) <= new Date(data.dateTo),
  {
    message: "dateFrom must be earlier than or equal to dateTo",
    path: ["dateTo"],
  }
);

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type GetEventsQuery = z.infer<typeof getEventsQuerySchema>;
