
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  RefreshCw,
  Search,
  Ticket,
  X,
  XCircle,
} from "lucide-react";

import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { useAuth } from "../../context/AuthContext";
import {
  cancelBooking,
  confirmBooking,
  getMyBookings,
} from "../../services/bookingService";

import type {
  BookingItem,
  BookingPagination,
  BookingStatus,
} from "../../types/booking";

type StatusFilter = "ALL" | BookingStatus;

type PendingBookingAction = {
  booking: BookingItem;
  action: "confirm" | "cancel";
};

const filters: StatusFilter[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatDateTime = (date: string) =>
  new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const getStatusStyle = (status: BookingStatus) => {
  switch (status) {
    case "CONFIRMED":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    case "CANCELLED":
      return "bg-red-500/10 text-red-600 dark:text-red-400";
    default:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }
};

const getAttendee = (booking: BookingItem) => {
  if (typeof booking.attendee === "string") {
    return {
      fullName: "Attendee details unavailable",
      email: "",
    };
  }

  return booking.attendee;
};

function BookingsPage() {
  const { user } = useAuth();

  const isAttendee = user?.role === "ATTENDEE";
  const isAdmin = user?.role === "ADMIN";

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [pagination, setPagination] =
    useState<BookingPagination | null>(null);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const [selectedBooking, setSelectedBooking] =
    useState<BookingItem | null>(null);
  const [pendingAction, setPendingAction] =
    useState<PendingBookingAction | null>(null);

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
    } catch {
      setError("Unable to retrieve bookings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const visibleBookings = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        booking.status === statusFilter;

      const attendee = getAttendee(booking);

      const matchesSearch =
        !normalizedSearch ||
        [
          booking.bookingReference,
          booking.eventTitle,
          booking.ticketTypeName,
          attendee.fullName,
          attendee.email,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, search, statusFilter]);

  const summary = useMemo(() => ({
    total: pagination?.total ?? 0,
    pending: bookings.filter((item) => item.status === "PENDING").length,
    confirmed: bookings.filter((item) => item.status === "CONFIRMED").length,
    cancelled: bookings.filter((item) => item.status === "CANCELLED").length,
  }), [bookings, pagination]);

  const requestAction = (
    booking: BookingItem,
    action: "confirm" | "cancel",
  ) => {
    setActionError("");
    setActionSuccess("");
    setPendingAction({ booking, action });
  };

  const handleAction = async () => {
    if (!pendingAction) return;

    const { booking, action } = pendingAction;

    try {
      setActionId(booking._id);
      setActionError("");
      setActionSuccess("");

      if (action === "confirm") {
        await confirmBooking(booking._id);
        setActionSuccess("Booking confirmed successfully.");
      } else {
        await cancelBooking(booking._id);
        setActionSuccess("Booking cancelled successfully.");
      }

      setPendingAction(null);

      if (selectedBooking?._id === booking._id) {
        setSelectedBooking(null);
      }

      await fetchBookings();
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
          : `Unable to ${action} this booking. Please try again.`;

      setActionError(message);
    } finally {
      setActionId(null);
    }
  };

  const canConfirm = (booking: BookingItem) =>
    isAttendee && booking.status === "PENDING";

  const canCancel = (booking: BookingItem) =>
    (isAttendee || isAdmin) &&
    (booking.status === "PENDING" ||
      booking.status === "CONFIRMED");

  const heading = isAttendee
    ? "My bookings"
    : isAdmin
      ? "All bookings"
      : "Bookings";

  const description = isAttendee
    ? "Keep track of your event reservations and ticket details."
    : isAdmin
      ? "Review and manage bookings across Evently."
      : "Monitor reservations made for your events.";

  return (
    <div className="space-y-6">
      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        title={
          pendingAction?.action === "confirm"
            ? "Confirm this booking?"
            : "Cancel this booking?"
        }
        description={
          pendingAction?.action === "confirm"
            ? `Confirm booking ${pendingAction?.booking.bookingReference}? This will mark the reservation as confirmed.`
            : `Are you sure you want to cancel booking ${pendingAction?.booking.bookingReference}? The reserved ticket inventory will be released.`
        }
        confirmLabel={
          pendingAction?.action === "confirm"
            ? "Confirm booking"
            : "Cancel booking"
        }
        cancelLabel="Go back"
        tone={pendingAction?.action === "cancel" ? "danger" : "primary"}
        isLoading={actionId !== null}
        onConfirm={handleAction}
        onClose={() => {
          if (!actionId) setPendingAction(null);
        }}
      />

      {/* Heading */}
      <section>
        <p className="text-sm text-[var(--muted)]">
          Workspace / Bookings
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          {heading}
        </h1>

        <p className="mt-1 text-sm text-[var(--muted)]">
          {description}
        </p>
      </section>

      {/* Summary cards */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total bookings"
          value={summary.total}
          icon={Ticket}
        />

        <SummaryCard
          label="Pending on this page"
          value={summary.pending}
          icon={Clock3}
        />

        <SummaryCard
          label="Confirmed on this page"
          value={summary.confirmed}
          icon={CheckCircle2}
        />

        <SummaryCard
          label="Cancelled on this page"
          value={summary.cancelled}
          icon={XCircle}
        />
      </section>

      {/* Feedback */}
      {actionError && (
        <Feedback
          type="error"
          message={actionError}
          onClose={() => setActionError("")}
        />
      )}

      {actionSuccess && (
        <Feedback
          type="success"
          message={actionSuccess}
          onClose={() => setActionSuccess("")}
        />
      )}

      {/* Filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search this page..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-3 text-sm outline-none transition focus:border-[var(--primary)]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                statusFilter === filter
                  ? "bg-[var(--gold-soft)] text-[var(--foreground)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
              }`}
            >
              {filter === "ALL"
                ? "All"
                : filter.charAt(0) +
                  filter.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </section>

      {/* Booking list */}
      {isLoading ? (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse border-b border-[var(--border)] bg-[var(--surface-secondary)]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={28}
          />

          <p className="mt-3 font-semibold">
            Something went wrong
          </p>

          <p className="mt-1 text-sm text-[var(--muted)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void fetchBookings()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)]"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-soft)]">
            <Ticket size={25} />
          </span>

          <h2 className="mt-4 text-lg font-semibold">
            {bookings.length === 0
              ? "No bookings yet"
              : "No matching bookings"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            {bookings.length === 0
              ? "Bookings will appear here when attendees reserve tickets."
              : "Try another search term or booking status."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="border-b border-[var(--border)] bg-[var(--surface-secondary)]">
                  <tr className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                    <th className="px-5 py-4">Booking</th>
                    <th className="px-5 py-4">Attendee</th>
                    <th className="px-5 py-4">Event / Ticket</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {visibleBookings.map((booking) => {
                    const attendee = getAttendee(booking);

                    return (
                      <tr
                        key={booking._id}
                        className="transition hover:bg-[var(--surface-secondary)]/60"
                      >
                        <td className="px-5 py-4">
                          <p className="text-xs font-bold text-[var(--foreground)]">
                            {booking.bookingReference}
                          </p>

                          <p className="mt-1 text-[10px] text-[var(--muted)]">
                            {booking.quantity} ticket(s)
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[160px] truncate text-sm font-semibold">
                            {attendee.fullName}
                          </p>

                          <p className="mt-1 max-w-[160px] truncate text-xs text-[var(--muted)]">
                            {attendee.email || "Email unavailable"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[190px] truncate text-sm font-semibold">
                            {booking.eventTitle}
                          </p>

                          <p className="mt-1 text-xs text-[var(--muted)]">
                            {booking.ticketTypeName}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold">
                          {formatCurrency(booking.totalAmount)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={booking.status} />
                        </td>

                        <td className="px-5 py-4 text-xs text-[var(--muted)]">
                          {formatDate(booking.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              title="View booking"
                              onClick={() =>
                                setSelectedBooking(booking)
                              }
                              className="rounded-lg border border-[var(--border)] p-2 transition hover:bg-[var(--surface-secondary)]"
                            >
                              <Eye size={15} />
                            </button>

                            {canConfirm(booking) && (
                              <button
                                type="button"
                                disabled={actionId === booking._id}
                                onClick={() =>
                                  requestAction(booking, "confirm")
                                }
                                className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-500/20 disabled:opacity-50"
                              >
                                Confirm
                              </button>
                            )}

                            {canCancel(booking) && (
                              <button
                                type="button"
                                disabled={actionId === booking._id}
                                onClick={() =>
                                  requestAction(booking, "cancel")
                                }
                                className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-500/20 disabled:opacity-50"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile and tablet cards */}
          <div className="grid gap-3 lg:hidden">
            {visibleBookings.map((booking) => {
              const attendee = getAttendee(booking);

              return (
                <article
                  key={booking._id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold">
                        {booking.bookingReference}
                      </p>

                      <p className="mt-1 truncate text-sm font-semibold">
                        {booking.eventTitle}
                      </p>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {booking.ticketTypeName}
                      </p>
                    </div>

                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-3">
                    <div>
                      <p className="text-[10px] text-[var(--muted)]">
                        Attendee
                      </p>

                      <p className="mt-1 truncate text-xs font-semibold">
                        {attendee.fullName}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-[var(--muted)]">
                        Total amount
                      </p>

                      <p className="mt-1 text-xs font-semibold">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-[var(--muted)]">
                        Quantity
                      </p>

                      <p className="mt-1 text-xs font-semibold">
                        {booking.quantity}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-[var(--muted)]">
                        Booked on
                      </p>

                      <p className="mt-1 text-xs font-semibold">
                        {formatDate(booking.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[var(--border)] pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold"
                    >
                      View details
                    </button>

                    {canConfirm(booking) && (
                      <button
                        type="button"
                        disabled={actionId === booking._id}
                        onClick={() =>
                          requestAction(booking, "confirm")
                        }
                        className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 disabled:opacity-50"
                      >
                        Confirm
                      </button>
                    )}

                    {canCancel(booking) && (
                      <button
                        type="button"
                        disabled={actionId === booking._id}
                        onClick={() =>
                          requestAction(booking, "cancel")
                        }
                        className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-600 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {!isLoading && pagination && pagination.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
          <p className="text-xs text-[var(--muted)]">
            Page {pagination.page} of {pagination.totalPages}
            {" · "}
            {pagination.total} bookings
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Booking detail modal */}
      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onConfirm={() => requestAction(selectedBooking, "confirm")}
          onCancel={() => requestAction(selectedBooking, "cancel")}
          canConfirm={canConfirm(selectedBooking)}
          canCancel={canCancel(selectedBooking)}
          isProcessing={actionId === selectedBooking._id}
        />
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Ticket;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[var(--muted)]">
          {label}
        </p>

        <span className="flex size-9 items-center justify-center rounded-xl bg-[var(--gold-soft)]">
          <Icon size={17} />
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tracking-tight">
        {value.toLocaleString("en-NG")}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${getStatusStyle(status)}`}
    >
      {status}
    </span>
  );
}

function Feedback({
  type,
  message,
  onClose,
}: {
  type: "error" | "success";
  message: string;
  onClose: () => void;
}) {
  const isError = type === "error";

  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-sm ${
        isError
          ? "border-red-500/20 bg-red-500/5 text-red-500"
          : "border-emerald-500/20 bg-emerald-500/5 text-emerald-600"
      }`}
    >
      <div className="flex items-center gap-2">
        {isError ? (
          <AlertCircle size={17} />
        ) : (
          <CheckCircle2 size={17} />
        )}
        {message}
      </div>

      <button type="button" onClick={onClose} aria-label="Dismiss message">
        <X size={16} />
      </button>
    </div>
  );
}

function BookingDetailsModal({
  booking,
  onClose,
  onConfirm,
  onCancel,
  canConfirm,
  canCancel,
  isProcessing,
}: {
  booking: BookingItem;
  onClose: () => void;
  onConfirm: () => void;
  onCancel: () => void;
  canConfirm: boolean;
  canCancel: boolean;
  isProcessing: boolean;
}) {
  const attendee = getAttendee(booking);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-detail-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[var(--border)] p-5">
          <div>
            <p className="text-xs text-[var(--muted)]">
              Booking details
            </p>

            <h2
              id="booking-detail-title"
              className="mt-1 text-lg font-bold"
            >
              {booking.bookingReference}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking details"
            className="rounded-lg p-2 hover:bg-[var(--surface-secondary)]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-[var(--muted)]">
              Booking status
            </span>

            <StatusBadge status={booking.status} />
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4">
            <div className="flex items-center gap-2 text-[var(--muted)]">
              <CalendarDays size={16} />
              <span className="text-xs">Event</span>
            </div>

            <p className="mt-2 font-semibold">
              {booking.eventTitle}
            </p>

            <div className="mt-4 flex items-center gap-2 text-[var(--muted)]">
              <Ticket size={16} />
              <span className="text-xs">Ticket</span>
            </div>

            <p className="mt-1 text-sm font-medium">
              {booking.ticketTypeName}
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Attendee
            </p>

            <p className="text-sm font-semibold">
              {attendee.fullName}
            </p>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {attendee.email || "Email unavailable"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <DetailItem
              label="Quantity"
              value={String(booking.quantity)}
            />

            <DetailItem
              label="Unit price"
              value={formatCurrency(booking.unitPrice)}
            />

            <DetailItem
              label="Total amount"
              value={formatCurrency(booking.totalAmount)}
            />

            <DetailItem
              label="Booked on"
              value={formatDateTime(booking.createdAt)}
            />

            {booking.confirmedAt && (
              <DetailItem
                label="Confirmed on"
                value={formatDateTime(booking.confirmedAt)}
              />
            )}

            {booking.cancelledAt && (
              <DetailItem
                label="Cancelled on"
                value={formatDateTime(booking.cancelledAt)}
              />
            )}
          </div>
        </div>

        {(canConfirm || canCancel) && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border)] p-5">
            {canConfirm && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={onConfirm}
                className="rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                Confirm booking
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                disabled={isProcessing}
                onClick={onCancel}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                Cancel booking
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[10px] text-[var(--muted)]">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold">
        {value}
      </p>
    </div>
  );
}

export default BookingsPage;
