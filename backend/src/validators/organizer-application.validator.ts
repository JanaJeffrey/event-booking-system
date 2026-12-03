
import { z } from "zod";

export const createOrganizerApplicationSchema = z
  .object({
    organizationName: z
      .string()
      .trim()
      .min(2, "Organization name must contain at least 2 characters")
      .max(150, "Organization name cannot exceed 150 characters")
      .optional(),

    phone: z
      .string()
      .trim()
      .min(7, "Please provide a valid phone number")
      .max(30, "Phone number cannot exceed 30 characters"),

    website: z
      .string()
      .trim()
      .url("Please provide a valid website URL")
      .max(255, "Website URL cannot exceed 255 characters")
      .optional(),

    experience: z
      .string()
      .trim()
      .min(20, "Please provide at least 20 characters about your experience")
      .max(2000, "Experience cannot exceed 2000 characters"),

    reason: z
      .string()
      .trim()
      .min(20, "Please explain why you want to become an organizer")
      .max(2000, "Reason cannot exceed 2000 characters"),
  })
  .strict();

export const reviewOrganizerApplicationSchema = z
  .object({
    action: z.enum(["APPROVE", "REJECT"]),

    rejectionReason: z
      .string()
      .trim()
      .min(10, "Please provide a meaningful rejection reason")
      .max(1000, "Rejection reason cannot exceed 1000 characters")
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.action === "REJECT" && !data.rejectionReason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A rejection reason is required",
        path: ["rejectionReason"],
      });
    }

    if (data.action === "APPROVE" && data.rejectionReason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A rejection reason cannot be provided when approving",
        path: ["rejectionReason"],
      });
    }
  });

export type CreateOrganizerApplicationInput = z.infer<
  typeof createOrganizerApplicationSchema
>;

export type ReviewOrganizerApplicationInput = z.infer<
  typeof reviewOrganizerApplicationSchema
>;
