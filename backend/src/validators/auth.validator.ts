
import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(100),

    email: z
      .string()
      .trim()
      .email("Please provide a valid email address")
      .max(254)
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72, "Password is too long for bcrypt"),

    role: z
      .enum(["ATTENDEE", "ORGANIZER"])
      .default("ATTENDEE"),

    organizationName: z
      .string()
      .trim()
      .min(2, "Organization name must contain at least 2 characters")
      .max(150)
      .optional(),

    phone: z
      .string()
      .trim()
      .min(7, "Please provide a valid phone number")
      .max(30)
      .optional(),

    website: z
      .string()
      .trim()
      .url("Please provide a valid website URL")
      .max(255)
      .optional(),

    experience: z
      .string()
      .trim()
      .min(20, "Please provide at least 20 characters about your experience")
      .max(2000)
      .optional(),

    reason: z
      .string()
      .trim()
      .min(20, "Please explain why you want to become an organizer")
      .max(2000)
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.role !== "ORGANIZER") return;

    const requiredFields = [
      "phone",
      "experience",
      "reason",
    ] as const;

    for (const field of requiredFields) {
      if (!data[field]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${field} is required when applying as an organizer`,
          path: [field],
        });
      }
    }
  });

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Please provide a valid email address")
      .max(254)
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(1, "Password is required")
      .max(72),

    role: z.enum(["ATTENDEE", "ORGANIZER", "ADMIN"]),
  })
  .strict();

export const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(100),

    currentPassword: z
      .string()
      .min(1, "Current password is required")
      .max(72),
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required")
      .max(72),

    newPassword: z
      .string()
      .min(8, "New password must contain at least 8 characters")
      .max(72, "Password is too long for bcrypt"),
  })
  .strict()
  .refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "New password must be different from your current password",
      path: ["newPassword"],
    }
  );

export const deactivateAccountSchema = z
  .object({
    password: z
      .string()
      .min(1, "Password is required")
      .max(72),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export type LoginInput = z.infer<typeof loginSchema>;
