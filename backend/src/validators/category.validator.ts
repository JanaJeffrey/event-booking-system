
import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must contain at least 2 characters")
    .max(80),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(500),

  imageUrl: z
    .string()
    .url("Provide a valid image URL")
    .optional()
    .or(z.literal("")),
}).strict();

export const updateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(80)
      .optional(),

    description: z
      .string()
      .trim()
      .min(10)
      .max(500)
      .optional(),

    imageUrl: z
      .string()
      .url()
      .optional()
      .or(z.literal("")),

    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update",
  );

export type CreateCategoryInput = z.infer<
  typeof createCategorySchema
>;

export type UpdateCategoryInput = z.infer<
  typeof updateCategorySchema
>;
