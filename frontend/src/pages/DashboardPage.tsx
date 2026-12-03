import { useEffect, useState } from "react";
import {
  CalendarDays,
  Ticket,
  Users,
  Wallet,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardAnalytics } from "../services/dashboardService";
import type {
  DashboardAnalytics,
  DashboardOverview,
} from "../types/dashboard";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function DashboardPage() {
  const { user } = useAuth();

  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");
      setIsLoading(true);

      const response = await getDashboardAnalytics();
      setAnalytics(response.data);
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data
          ? String(err.response.data.message)
          : "Unable to load dashboard analytics. Please try again.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboard();
  }, []);

  const overview = analytics?.overview;

  const isAdmin = analytics?.role === "ADMIN";
  const isOrganizer = analytics?.role === "ORGANIZER";
  const isAttendee = analytics?.role === "ATTENDEE";

  const getStats = (data: DashboardOverview) => {
    if (isAdmin) {
      return [
        {
          label: "Total Users",
          value: data.totalUsers ?? 0,
          icon: Users,
        },
        {
          label: "Total Events",
          value: data.totalEvents ?? 0,
          icon: CalendarDays,
        },
        {
          label: "Published Events",
          value: data.publishedEvents ?? 0,
          icon: CheckCircle2,
        },
        {
          label: "Total Bookings",
          value: data.totalBookings,
          icon: Ticket,
        },
        {
          label: "Confirmed Bookings",
          value: data.confirmedBookings,
          icon: CheckCircle2,
        },
        {
          label: "Revenue",
          value: formatCurrency(data.revenue),
          icon: Wallet,
        },
      ];
    }

    if (isOrganizer) {
      return [
        {
          label: "Total Events",
          value: data.totalEvents ?? 0,
          icon: CalendarDays,
        },
        {
          label: "Published Events",
          value: data.publishedEvents ?? 0,
          icon: CheckCircle2,
        },
        {
          label: "Total Bookings",
          value: data.totalBookings,
          icon: Ticket,
        },
        {
          label: "Confirmed Bookings",
          value: data.confirmedBookings,
          icon: CheckCircle2,
        },
        {
          label: "Pending Bookings",
          value: data.pendingBookings,
          icon: Clock3,
        },
        {
          label: "Revenue",
          value: formatCurrency(data.revenue),
          icon: Wallet,
        },
      ];
    }

    return [
      {
        label: "Total Bookings",
        value: data.totalBookings,
        icon: Ticket,
      },
      {
        label: "Upcoming Bookings",
        value: data.upcomingBookings ?? 0,
        icon: CalendarDays,
      },
      {
        label: "Confirmed Bookings",
        value: data.confirmedBookings,
        icon: CheckCircle2,
      },
      {
        label: "Pending Bookings",
        value: data.pendingBookings,
        icon: Clock3,
      },
      {
        label: "Cancelled Bookings",
        value: data.cancelledBookings,
        icon: XCircle,
      },
      {
        label: "Total Booking Value",
        value: formatCurrency(data.revenue),
        icon: Wallet,
      },
    ];
  };

  const stats = overview ? getStats(overview) : [];

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm text-[var(--muted)]">
            {new Date().toLocaleDateString("en-NG", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, {user?.fullName?.split(" ")[0] || "there"}.
          </h1>

          <p className="mt-1 text-sm text-[var(--muted)]">
            {isAdmin
              ? "Here's an overview of your entire Evently platform."
              : isOrganizer
                ? "Here's what's happening with your events."
                : "Here's an overview of your bookings and experiences."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            disabled={isLoading}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm font-medium transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {isOrganizer && (
            <Link
              to="/dashboard/events"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] transition hover:opacity-90"
            >
              <CalendarDays size={16} />
              Manage events
            </Link>
          )}
        </div>
      </section>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <div className="flex items-center gap-3 text-red-500">
            <AlertCircle size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>

          <button
            type="button"
            onClick={() => void fetchDashboard()}
            className="mt-4 rounded-lg bg-[var(--surface)] px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      ) : overview ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.label}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--gold-border)]"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[var(--muted)]">
                      {stat.label}
                    </p>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-[var(--foreground)]">
                      <Icon size={19} />
                    </span>
                  </div>

                  <p className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl">
                    {stat.value}
                  </p>
                </article>
              );
            })}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">Booking overview</h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Current booking status distribution
                  </p>
                </div>
                <Ticket size={19} className="text-[var(--muted)]" />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  {
                    label: "Confirmed",
                    value: overview.confirmedBookings,
                    color: "bg-emerald-500",
                  },
                  {
                    label: "Pending",
                    value: overview.pendingBookings,
                    color: "bg-amber-500",
                  },
                  {
                    label: "Cancelled",
                    value: overview.cancelledBookings,
                    color: "bg-red-500",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-[var(--surface-secondary)] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${item.color}`} />
                      <span className="text-xs text-[var(--muted)]">
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-3 text-xl font-bold">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-[var(--surface-secondary)]">
                {overview.totalBookings > 0 && (
                  <div className="flex h-full w-full">
                    <div
                      className="bg-emerald-500"
                      style={{
                        width: `${
                          (overview.confirmedBookings /
                            overview.totalBookings) *
                          100
                        }%`,
                      }}
                    />
                    <div
                      className="bg-amber-500"
                      style={{
                        width: `${
                          (overview.pendingBookings /
                            overview.totalBookings) *
                          100
                        }%`,
                      }}
                    />
                    <div
                      className="bg-red-500"
                      style={{
                        width: `${
                          (overview.cancelledBookings /
                            overview.totalBookings) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                )}
              </div>
            </article>

            <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">
                    {isAttendee ? "Your bookings" : "Recent bookings"}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Latest booking activity
                  </p>
                </div>
                <Clock3 size={19} className="text-[var(--muted)]" />
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-[var(--surface-secondary)] p-4">
                <div>
                  <p className="text-xs text-[var(--muted)]">
                    Bookings in your records
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {analytics?.recentBookings.pagination.total ?? 0}
                  </p>
                </div>
                <Ticket size={25} className="text-[var(--primary)]" />
              </div>

              <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
                Your latest booking records and details will be available in
                the bookings section.
              </p>

              <Link
                to="/dashboard/bookings"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
              >
                View bookings
                <ArrowUpRight size={15} />
              </Link>
            </article>
          </section>
        </>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <p className="font-semibold">Dashboard data unavailable</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            The server returned no analytics data.
          </p>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
