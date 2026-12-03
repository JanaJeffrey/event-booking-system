export type DashboardRole = "ADMIN" | "ORGANIZER" | "ATTENDEE";

export interface DashboardOverview {
  totalUsers?: number;
  totalEvents?: number;
  publishedEvents?: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  revenue: number;
  upcomingBookings?: number;
}

export interface DashboardAnalytics {
  role: DashboardRole;
  overview: DashboardOverview;
  recentBookings: {
    bookings: unknown[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
  charts: Record<string, unknown>;
}

export interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardAnalytics;
}