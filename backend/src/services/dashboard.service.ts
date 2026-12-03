import Event, { EventStatus } from "../models/Event";
import Booking, { BookingStatus } from "../models/Booking";
import User, { UserRole } from "../models/User";
import type { DashboardData } from "../types/dashboard";

export interface DashboardActor {
  id: string;
  role: UserRole;
}

export interface DashboardFilters {
  page?: number;
  limit?: number;
  dateFrom?: Date;
  dateTo?: Date;
}

const getBookingStatistics = async (filter: any) => {
  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    revenueResult,
  ] = await Promise.all([
    Booking.countDocuments(filter),
    Booking.countDocuments({
      ...filter,
      status: BookingStatus.PENDING,
    }),
    Booking.countDocuments({
      ...filter,
      status: BookingStatus.CONFIRMED,
    }),
    Booking.countDocuments({
      ...filter,
      status: BookingStatus.CANCELLED,
    }),
    Booking.aggregate([
      {
        $match: {
          ...filter,
          status: BookingStatus.CONFIRMED,
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
        },
      },
    ]),
  ]);

  return {
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    revenue: revenueResult[0]?.totalRevenue ?? 0,
  };
};

const getRecentBookings = async (
  filter: any,
  page: number,
  limit: number,
) => {
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate<{
        attendee: {
          fullName: string;
          email: string;
        } | null;
        event: {
          title: string;
          eventDate: Date;
          venue: string;
        } | null;
      }>([
        {
          path: "attendee",
          select: "fullName email",
        },
        {
          path: "event",
          select: "title eventDate venue",
        },
      ])
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Booking.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getBookingTrends = async (filter: any) => {
  return Booking.aggregate([
    { $match: filter },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
          },
        },
        totalBookings: { $sum: 1 },
        confirmedBookings: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              1,
              0,
            ],
          },
        },
        revenue: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              "$totalAmount",
              0,
            ],
          },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

const getEventPerformance = async (filter: any) => {
  return Booking.aggregate([
    { $match: filter },
    {
      $group: {
        _id: "$event",
        eventTitle: { $first: "$eventTitle" },
        totalBookings: { $sum: 1 },
        confirmedBookings: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              1,
              0,
            ],
          },
        },
        ticketsSold: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              "$quantity",
              0,
            ],
          },
        },
        revenue: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              "$totalAmount",
              0,
            ],
          },
        },
      },
    },
    { $sort: { confirmedBookings: -1, revenue: -1 } },
    { $limit: 5 },
  ]);
};

const getTicketTypePerformance = async (filter: any) => {
  return Booking.aggregate([
    {
      $match: filter,
    },
    {
      $group: {
        _id: {
          event: "$event",
          eventTitle: "$eventTitle",
          ticketTypeName: "$ticketTypeName",
        },
        totalBookings: {
          $sum: 1,
        },
        confirmedBookings: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              1,
              0,
            ],
          },
        },
        ticketsSold: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              "$quantity",
              0,
            ],
          },
        },
        revenue: {
          $sum: {
            $cond: [
              { $eq: ["$status", BookingStatus.CONFIRMED] },
              "$totalAmount",
              0,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        eventId: "$_id.event",
        eventTitle: "$_id.eventTitle",
        ticketTypeName: "$_id.ticketTypeName",
        totalBookings: 1,
        confirmedBookings: 1,
        ticketsSold: 1,
        revenue: 1,
      },
    },
    {
      $sort: {
        ticketsSold: -1,
        revenue: -1,
      },
    },
    {
      $limit: 10,
    },
  ]);
};

const getBookingStatusAnalytics = async (filter: any) => {
  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
  ] = await Promise.all([
    Booking.countDocuments(filter),
    Booking.countDocuments({
      ...filter,
      status: BookingStatus.PENDING,
    }),
    Booking.countDocuments({
      ...filter,
      status: BookingStatus.CONFIRMED,
    }),
    Booking.countDocuments({
      ...filter,
      status: BookingStatus.CANCELLED,
    }),
  ]);

  const cancellationRate =
    totalBookings > 0
      ? Number(((cancelledBookings / totalBookings) * 100).toFixed(2))
      : 0;

  const confirmationRate =
    totalBookings > 0
      ? Number(((confirmedBookings / totalBookings) * 100).toFixed(2))
      : 0;

  return {
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    cancellationRate,
    confirmationRate,
    distribution: [
      { status: BookingStatus.PENDING, count: pendingBookings },
      { status: BookingStatus.CONFIRMED, count: confirmedBookings },
      { status: BookingStatus.CANCELLED, count: cancelledBookings },
    ],
  };
};

const getMonthlyRevenueAnalytics = async (filter: any) => {
  return Booking.aggregate([
    {
      $match: {
        ...filter,
        status: BookingStatus.CONFIRMED,
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        revenue: {
          $sum: "$totalAmount",
        },
        ticketsSold: {
          $sum: "$quantity",
        },
        bookings: {
          $sum: 1,
        },
      },
    },
    {
      $project: {
        _id: 0,
        year: "$_id.year",
        month: "$_id.month",
        revenue: 1,
        ticketsSold: 1,
        bookings: 1,
      },
    },
    {
      $sort: {
        year: 1,
        month: 1,
      },
    },
  ]);
};

const getEventAttendanceAnalytics = async (filter: any) => {
  return Booking.aggregate([
    {
      $match: {
        ...filter,
        status: BookingStatus.CONFIRMED,
      },
    },
    {
      $group: {
        _id: "$event",
        eventTitle: {
          $first: "$eventTitle",
        },
        confirmedBookings: {
          $sum: 1,
        },
        ticketsBooked: {
          $sum: "$quantity",
        },
      },
    },
    {
      $lookup: {
        from: "events",
        localField: "_id",
        foreignField: "_id",
        as: "event",
      },
    },
    {
      $unwind: {
        path: "$event",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 0,
        eventId: "$_id",
        eventTitle: 1,
        confirmedBookings: 1,
        ticketsBooked: 1,
        eventDate: "$event.eventDate",
        venue: "$event.venue",
        ticketCapacity: {
          $sum: "$event.ticketTypes.totalQuantity",
        },
        availableTickets: {
          $sum: "$event.ticketTypes.availableQuantity",
        },
      },
    },
    {
      $addFields: {
        attendanceRate: {
          $cond: [
            { $gt: ["$ticketCapacity", 0] },
            {
              $multiply: [
                {
                  $divide: [
                    "$ticketsBooked",
                    "$ticketCapacity",
                  ],
                },
                100,
              ],
            },
            0,
          ],
        },
      },
    },
    {
      $sort: {
        ticketsBooked: -1,
      },
    },
    {
      $limit: 10,
    },
  ]);
};

export const getDashboardAnalytics = async (
  actor: DashboardActor,
  filters: DashboardFilters,
): Promise<DashboardData> => {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;

  if (
    filters.dateFrom &&
    filters.dateTo &&
    filters.dateFrom > filters.dateTo
  ) {
    throw new Error("Start date cannot be after end date");
  }

  // Apply the selected date range to booking creation dates.
  const dateFilter: any = {};

  if (filters.dateFrom || filters.dateTo) {
    dateFilter.createdAt = {};

    if (filters.dateFrom) {
      dateFilter.createdAt.$gte = filters.dateFrom;
    }

    if (filters.dateTo) {
      dateFilter.createdAt.$lte = filters.dateTo;
    }
  }

  // ADMIN DASHBOARD
  if (actor.role === UserRole.ADMIN) {
    const bookingFilter = { ...dateFilter };

    const [
      totalUsers,
      totalEvents,
      publishedEvents,
      bookingStatistics,
      recentBookings,
      bookingTrends,
      eventPerformance,
      ticketTypePerformance,
      bookingStatusAnalytics,
      monthlyRevenueAnalytics,
      eventAttendanceAnalytics,
    ] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Event.countDocuments({ status: EventStatus.PUBLISHED }),
      getBookingStatistics(bookingFilter),
      getRecentBookings(bookingFilter, page, limit),
      getBookingTrends(bookingFilter),
      getEventPerformance(bookingFilter),
      getTicketTypePerformance(bookingFilter),
      getBookingStatusAnalytics(bookingFilter),
      getMonthlyRevenueAnalytics(bookingFilter),
      getEventAttendanceAnalytics(bookingFilter),
    ]);

    return {
      role: UserRole.ADMIN,
      overview: {
        totalUsers,
        totalEvents,
        publishedEvents,
        ...bookingStatistics,
      },
      recentBookings,
      charts: {
        bookingTrends,
        eventPerformance,
        ticketTypePerformance,
        bookingStatusAnalytics,
        monthlyRevenueAnalytics,
        eventAttendanceAnalytics,
      },
    };
  }

  // ORGANIZER DASHBOARD
  if (actor.role === UserRole.ORGANIZER) {
    const organizerEvents = await Event.find({
      organizer: actor.id,
    })
      .select("_id")
      .lean();

    const eventIds = organizerEvents.map((event) => event._id);

    const bookingFilter: any = {
      event: { $in: eventIds },
      ...dateFilter,
    };

    const [
      totalEvents,
      publishedEvents,
      bookingStatistics,
      recentBookings,
      bookingTrends,
      eventPerformance,
      ticketTypePerformance,
      bookingStatusAnalytics,
      monthlyRevenueAnalytics,
      eventAttendanceAnalytics,
    ] = await Promise.all([
      Event.countDocuments({ organizer: actor.id }),
      Event.countDocuments({
        organizer: actor.id,
        status: EventStatus.PUBLISHED,
      }),
      getBookingStatistics(bookingFilter),
      getRecentBookings(bookingFilter, page, limit),
      getBookingTrends(bookingFilter),
      getEventPerformance(bookingFilter),
      getTicketTypePerformance(bookingFilter),
      getBookingStatusAnalytics(bookingFilter),
      getMonthlyRevenueAnalytics(bookingFilter),
      getEventAttendanceAnalytics(bookingFilter),
    ]);

    return {
      role: UserRole.ORGANIZER,
      overview: {
        totalEvents,
        publishedEvents,
        ...bookingStatistics,
      },
      recentBookings,
      charts: {
        bookingTrends,
        eventPerformance,
        ticketTypePerformance,
        bookingStatusAnalytics,
        monthlyRevenueAnalytics,
        eventAttendanceAnalytics,
      },
    };
  }

  // ATTENDEE DASHBOARD
  if (actor.role === UserRole.ATTENDEE) {
    const bookingFilter: any = {
      attendee: actor.id,
      ...dateFilter,
    };

    const upcomingEventIds = await Event.find({
      status: EventStatus.PUBLISHED,
      eventDate: { $gt: new Date() },
    }).distinct("_id");

    const [
      bookingStatistics,
      upcomingBookings,
      recentBookings,
      bookingTrends,
      ticketTypePerformance,
      bookingStatusAnalytics,
    ] = await Promise.all([
      getBookingStatistics(bookingFilter),
      Booking.countDocuments({
        ...bookingFilter,
        event: { $in: upcomingEventIds },
        status: {
          $in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
      }),
      getRecentBookings(bookingFilter, page, limit),
      getBookingTrends(bookingFilter),
      getTicketTypePerformance(bookingFilter),
      getBookingStatusAnalytics(bookingFilter),
    ]);

    return {
      role: UserRole.ATTENDEE,
      overview: {
        ...bookingStatistics,
        upcomingBookings,
      },
      recentBookings,
      charts: {
        bookingTrends,
        ticketTypePerformance,
        bookingStatusAnalytics,
      },
    };
  }

  throw new Error("Unsupported dashboard role");
};
