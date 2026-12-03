
import { z } from "zod";

export const createTicketTypeSchema = z.object({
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
    .int()
    .min(0, "Ticket price cannot be negative"),

  totalQuantity: z
    .number()
    .int()
    .min(1, "Ticket quantity must be at least 1"),
});

export const updateTicketTypeSchema = z
  .object({
    price: z
      .number()
      .int()
      .min(0)
      .optional(),

    totalQuantity: z
      .number()
      .int()
      .min(1)
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update"
  );

export type CreateTicketTypeInput = z.infer<
  typeof createTicketTypeSchema
>;

export type UpdateTicketTypeInput = z.infer<
  typeof updateTicketTypeSchema
>;
