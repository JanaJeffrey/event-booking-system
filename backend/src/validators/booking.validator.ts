
import { z } from "zod";

export const createBookingSchema = z.object({
  eventId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid event ID"),

  ticketTypeId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid ticket type ID"),

  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "You must book at least one ticket")
    .max(10, "You cannot book more than 10 tickets at once"),
});

export type CreateBookingInput = z.infer<
  typeof createBookingSchema
>;
