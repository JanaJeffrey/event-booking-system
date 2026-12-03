import { Request, Response } from "express";
import {
  getDashboardAnalytics,
  DashboardActor,
} from "../services/dashboard.service";
import { dashboardQuerySchema } from "../validators/dashboard.validator";

export const getDashboard = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const query = dashboardQuerySchema.safeParse(req.query);

    if (!query.success) {
      res.status(400).json({
        success: false,
        message: "Invalid dashboard filters",
        errors: query.error.flatten(),
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const actor: DashboardActor = {
      id: req.user.id,
      role: req.user.role,
    };

    const analytics = await getDashboardAnalytics(actor, {
      page: query.data.page,
      limit: query.data.limit,
      dateFrom: query.data.dateFrom,
      dateTo: query.data.dateTo,
    });

    res.status(200).json({
      success: true,
      message: "Dashboard analytics retrieved successfully",
      data: analytics,
    });
  } catch (error) {
    console.error("Dashboard controller error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard analytics",
    });
  }
};