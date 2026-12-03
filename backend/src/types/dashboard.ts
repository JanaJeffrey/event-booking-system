import type { Types } from "mongoose";
import { UserRole } from "../models/User";

export interface BookingOverview {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  revenue: number;
}

export interface AdminOverview extends BookingOverview {
  totalUsers: number;
  totalEvents: number;
  publishedEvents: number;
}

export interface OrganizerOverview extends BookingOverview {
  totalEvents: number;
  publishedEvents: number;
}

export interface AttendeeOverview extends BookingOverview {
  upcomingBookings: number;
}

export interface BookingTrend {
  _id: string;
  totalBookings: number;
  confirmedBookings: number;
  revenue: number;
}

export interface EventPerformance {
  _id: string;
  eventTitle: string;
  totalBookings: number;
  confirmedBookings: number;
  ticketsSold: number;
  revenue: number;
}

export interface TicketTypePerformance {
  eventId: string;
  eventTitle: string;
  ticketTypeName: string;
  totalBookings: number;
  confirmedBookings: number;
  ticketsSold: number;
  revenue: number;
}

export interface BookingStatusAnalytics {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  cancellationRate: number;
  confirmationRate: number;
  distribution: {
    status: "PENDING" | "CONFIRMED" | "CANCELLED";
    count: number;
  }[];
}

export interface MonthlyRevenueAnalytics {
  year: number;
  month: number;
  revenue: number;
  ticketsSold: number;
  bookings: number;
}

export interface EventAttendanceAnalytics {
  eventId: string;
  eventTitle: string;
  confirmedBookings: number;
  ticketsBooked: number;
  eventDate?: string | Date;
  venue?: string;
  ticketCapacity: number;
  availableTickets: number;
  attendanceRate: number;
}

export interface DashboardBooking {
  _id: string | Types.ObjectId;
  bookingReference: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  createdAt: string | Date;
  attendee?: {
    fullName: string;
    email: string;
  } | null;
  event?: {
    title: string;
    eventDate: string | Date;
    venue: string;
  } | null;
}

export interface DashboardPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RecentBookings {
  bookings: DashboardBooking[];
  pagination: DashboardPagination;
}

export interface AdminDashboardData {
  role: UserRole.ADMIN;
  overview: AdminOverview;
  recentBookings: RecentBookings;
  charts: {
    bookingTrends: BookingTrend[];
    eventPerformance: EventPerformance[];
    ticketTypePerformance: TicketTypePerformance[];
    bookingStatusAnalytics: BookingStatusAnalytics;
    monthlyRevenueAnalytics: MonthlyRevenueAnalytics[];
    eventAttendanceAnalytics: EventAttendanceAnalytics[];
  };
}

export interface OrganizerDashboardData {
  role: UserRole.ORGANIZER;
  overview: OrganizerOverview;
  recentBookings: RecentBookings;
  charts: {
    bookingTrends: BookingTrend[];
    eventPerformance: EventPerformance[];
    ticketTypePerformance: TicketTypePerformance[];
    bookingStatusAnalytics: BookingStatusAnalytics;
    monthlyRevenueAnalytics: MonthlyRevenueAnalytics[];
    eventAttendanceAnalytics: EventAttendanceAnalytics[];
  };
}

export interface AttendeeDashboardData {
  role: UserRole.ATTENDEE;
  overview: AttendeeOverview;
  recentBookings: RecentBookings;
  charts: {
    bookingTrends: BookingTrend[];
    ticketTypePerformance: TicketTypePerformance[];
    bookingStatusAnalytics: BookingStatusAnalytics;
  };
}

export type DashboardData =
  | AdminDashboardData
  | OrganizerDashboardData
  | AttendeeDashboardData;