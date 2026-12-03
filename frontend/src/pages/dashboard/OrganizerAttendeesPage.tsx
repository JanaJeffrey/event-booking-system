
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Mail,
  CalendarDays,
  Ticket,
} from "lucide-react";

import { getMyBookings } from "../../services/bookingService";
import type {
  BookingItem,
  BookingPagination,
} from "../../types/booking";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getStatusStyle(status: BookingItem["status"]) {
  switch (status) {
    case "CONFIRMED":
      return "bg-emerald-500/10 text-emerald-600";
    case "PENDING":
      return "bg-amber-500/10 text-amber-600";
    case "CANCELLED":
      return "bg-red-500/10 text-red-500";
  }
}

function OrganizerAttendeesPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [pagination, setPagination] =
    useState<BookingPagination | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getMyBookings({
        page,
        limit: 10,
      });

      setBookings(response.data.bookings);
      setPagination(response.data.pagination);
    } catch (err) {
      console.error("Failed to load organizer attendees:", err);
      setError(
        "Unable to load attendee records. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return bookings;

    return bookings.filter((booking) => {
      const attendee =
        typeof booking.attendee === "string"
          ? ""
          : `${booking.attendee.fullName} ${booking.attendee.email}`;

      return [
        attendee,
        booking.eventTitle,
        booking.ticketTypeName,
        booking.bookingReference,
        booking.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [bookings, search]);

  const attendeeCount = pagination?.total ?? 0;

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[var(--muted)]">
            Your event participants
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Attendees
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            View the people who have booked tickets for your events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchBookings()}
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[var(--muted)]">
              Total booking records
            </p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold-soft)]">
              <Users size={19} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold">
            {isLoading ? "—" : attendeeCount}
          </p>
        </article>

        <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[var(--muted)]">
              Records on this page
            </p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--gold-soft)]">
              <Ticket size={19} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold">
            {isLoading ? "—" : bookings.length}
          </p>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">Attendee records</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Booking records for events you organize
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search attendees or events..."
              className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-3 text-sm outline-none transition focus:border-[#C6A15B]"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-[var(--surface-secondary)]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <AlertCircle
              size={28}
              className="mx-auto text-red-500"
            />
            <p className="mt-3 text-sm font-medium">{error}</p>
            <button
              type="button"
              onClick={() => void fetchBookings()}
              className="mt-4 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)]"
            >
              Try again
            </button>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-10 text-center">
            <Users
              size={34}
              className="mx-auto text-[var(--muted)]"
            />
            <h3 className="mt-4 font-semibold">
              {search ? "No matching records" : "No attendees yet"}
            </h3>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {search
                ? "Try a different search term."
                : "Attendees who book tickets for your events will appear here."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--muted)]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Attendee</th>
                    <th className="px-5 py-4 font-semibold">Event</th>
                    <th className="px-5 py-4 font-semibold">Ticket</th>
                    <th className="px-5 py-4 font-semibold">Quantity</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Booked</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filteredBookings.map((booking) => {
                    const attendee =
                      typeof booking.attendee === "string"
                        ? null
                        : booking.attendee;

                    return (
                      <tr key={booking._id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold">
                            {attendee?.fullName ?? "Attendee unavailable"}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {attendee?.email ?? "No email available"}
                          </p>
                        </td>
                        <td className="max-w-[200px] px-5 py-4">
                          <p className="truncate font-medium">
                            {booking.eventTitle}
                          </p>
                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {booking.bookingReference}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          {booking.ticketTypeName}
                        </td>
                        <td className="px-5 py-4">
                          {booking.quantity}
                        </td>
                        <td className="px-5 py-4 font-semibold">
                          {formatCurrency(booking.totalAmount)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(booking.status)}`}
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-[var(--muted)]">
                          {formatDate(booking.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-[var(--border)] md:hidden">
              {filteredBookings.map((booking) => {
                const attendee =
                  typeof booking.attendee === "string"
                    ? null
                    : booking.attendee;

                return (
                  <article key={booking._id} className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {attendee?.fullName ?? "Attendee unavailable"}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 break-all text-xs text-[var(--muted)]">
                          <Mail size={13} className="shrink-0" />
                          {attendee?.email ?? "No email available"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-bold ${getStatusStyle(booking.status)}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                      <p className="font-semibold">{booking.eventTitle}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {booking.bookingReference}
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-[var(--muted)]">
                            Ticket
                          </p>
                          <p className="mt-1 font-medium">
                            {booking.ticketTypeName}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[var(--muted)]">
                            Quantity
                          </p>
                          <p className="mt-1 font-medium">
                            {booking.quantity}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[var(--muted)]">
                            Amount
                          </p>
                          <p className="mt-1 font-semibold">
                            {formatCurrency(booking.totalAmount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[var(--muted)]">
                            Booking date
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs font-medium">
                            <CalendarDays size={13} />
                            {formatDate(booking.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {!isLoading && !error && pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-[var(--border)] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[var(--muted)]">
              Page {pagination.page} of {pagination.totalPages}
              {" · "}
              {pagination.total} booking records
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage((current) => current - 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border)] px-3 text-sm font-medium disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>
              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border)] px-3 text-sm font-medium disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default OrganizerAttendeesPage;
