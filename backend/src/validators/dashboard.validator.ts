import { z } from "zod";

export const dashboardQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    dateFrom: z.coerce.date().optional(),

    dateTo: z.coerce.date().optional(),
  })
  .strict()
  .refine(
    (data) =>
      !data.dateFrom ||
      !data.dateTo ||
      data.dateFrom <= data.dateTo,
    {
      message: "Start date cannot be after end date",
      path: ["dateFrom"],
    },
  );

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;