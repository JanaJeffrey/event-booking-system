import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  CalendarDays,
  MapPin,
  Ticket,
  MoreHorizontal,
  Eye,
  EyeOff,
  Trash2,
  RefreshCw,
  AlertCircle,
  CalendarX,
} from "lucide-react";

import ConfirmDialog from "../../components/ui/ConfirmDialog";
import type { EventItem, EventPagination } from "../../types/event";
import {
  getMyEvents,
  publishEvent,
  unpublishEvent,
  deleteEvent,
} from "../../services/organizerEventService";

type StatusFilter = "ALL" | "PUBLISHED" | "DRAFT" | "UNPUBLISHED" | "CANCELLED";

const filters: StatusFilter[] = [
  "ALL",
  "PUBLISHED",
  "DRAFT",
  "UNPUBLISHED",
  "CANCELLED",
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

function OrganizerEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [pagination, setPagination] = useState<EventPagination | null>(null);

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  type PendingEventAction = {
    event: EventItem;
    action: "PUBLISH" | "UNPUBLISH" | "DELETE";
  };

  const [pendingAction, setPendingAction] =
    useState<PendingEventAction | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getMyEvents({
        page,
        limit: 9,
        search: appliedSearch || undefined,
        sort: "newest",
      });

      setEvents(response.data.events);
      setPagination(response.data.pagination);
    } catch {
      setError("Unable to retrieve your events. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const visibleEvents =
    statusFilter === "ALL"
      ? events
      : events.filter((event) => event.status === statusFilter);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
  };

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status);
  };

  const requestPublishToggle = (event: EventItem) => {
    setActionError("");

    setPendingAction({
      event,
      action: event.status === "PUBLISHED" ? "UNPUBLISH" : "PUBLISH",
    });
  };

  const requestDelete = (event: EventItem) => {
    setActionError("");

    setPendingAction({
      event,
      action: "DELETE",
    });
  };

  const confirmEventAction = async () => {
    if (!pendingAction) return;

    const { event, action } = pendingAction;

    try {
      setActionId(event._id);
      setActionError("");

      if (action === "DELETE") {
        await deleteEvent(event._id);

        setPendingAction(null);

        if (events.length === 1 && page > 1) {
          setPage((current) => current - 1);
        } else {
          await fetchEvents();
        }

        return;
      }

      if (action === "PUBLISH") {
        await publishEvent(event._id);
      } else {
        await unpublishEvent(event._id);
      }

      setPendingAction(null);
      await fetchEvents();
    } catch {
      setActionError(
        `Could not ${
          action === "DELETE"
            ? "delete"
            : action === "PUBLISH"
              ? "publish"
              : "unpublish"
        } "${event.title}". Please try again.`,
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6">
      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        title={
          pendingAction?.action === "DELETE"
            ? "Delete this event?"
            : pendingAction?.action === "PUBLISH"
              ? "Publish this event?"
              : "Unpublish this event?"
        }
        description={
          pendingAction?.action === "DELETE"
            ? `You are about to permanently delete "${pendingAction.event.title}". This action cannot be undone.`
            : pendingAction?.action === "PUBLISH"
              ? `Publishing "${pendingAction.event.title}" will make it available for public discovery and booking.`
              : `Unpublishing "${pendingAction?.event.title}" will remove it from public event discovery.`
        }
        confirmLabel={
          pendingAction?.action === "DELETE"
            ? "Delete event"
            : pendingAction?.action === "PUBLISH"
              ? "Publish event"
              : "Unpublish event"
        }
        cancelLabel="Cancel"
        tone={pendingAction?.action === "DELETE" ? "danger" : "primary"}
        isLoading={actionId !== null}
        onConfirm={confirmEventAction}
        onClose={() => {
          if (!actionId) setPendingAction(null);
        }}
      />

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[var(--muted)]">Workspace / Events</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            My events
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Create, organize and manage your events.
          </p>
        </div>

        <Link
          to="/dashboard/events/create"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] transition hover:opacity-90"
        >
          <Plus size={18} />
          Create event
        </Link>
      </section>

      {/* Search and filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <form onSubmit={handleSearch} className="relative w-full sm:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your events..."
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-3 text-sm outline-none transition focus:border-[var(--primary)]"
          />
        </form>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => handleStatusChange(filter)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                statusFilter === filter
                  ? "bg-[var(--gold-soft)] text-[var(--foreground)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-secondary)]"
              }`}
            >
              {filter === "ALL"
                ? "All"
                : filter.charAt(0) + filter.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </section>

      {actionError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-500">
          <AlertCircle size={17} />
          {actionError}
        </div>
      )}

      {/* Event list */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-72 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <AlertCircle className="mx-auto text-red-500" size={28} />
          <p className="mt-3 font-semibold">Something went wrong</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{error}</p>
          <button
            type="button"
            onClick={() => void fetchEvents()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)]"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      ) : visibleEvents.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--gold-soft)]">
            <CalendarX size={25} />
          </span>

          <h2 className="mt-4 text-lg font-semibold">
            {events.length === 0 ? "No events created yet" : "No matching events"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            {events.length === 0
              ? "Your events will appear here once you create your first one."
              : "Try changing the search term or selecting another status."}
          </p>

          {events.length === 0 && (
            <Link
              to="/dashboard/events/create"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)]"
            >
              <Plus size={17} />
              Create your first event
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleEvents.map((event) => {
              const totalTickets = event.ticketTypes.reduce(
                (sum, ticket) => sum + ticket.totalQuantity,
                0,
              );

              const availableTickets = event.ticketTypes.reduce(
                (sum, ticket) => sum + ticket.availableQuantity,
                0,
              );

              const lowestPrice =
                event.ticketTypes.length > 0
                  ? Math.min(...event.ticketTypes.map((ticket) => ticket.price))
                  : 0;

              const isPublished = event.status === "PUBLISHED";

              return (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:border-[var(--gold-border)]"
                >
                  <div className="relative h-40 bg-[var(--surface-secondary)]">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <CalendarDays
                          size={34}
                          className="text-[var(--muted)]"
                        />
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${
                        isPublished
                          ? "bg-emerald-500 text-white"
                          : "bg-[var(--surface)] text-[var(--foreground)]"
                      }`}
                    >
                      {event.status}
                    </span>

                    <div className="absolute right-3 top-3">
                      <div className="relative">
                        <details className="group">
                          <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-xl bg-black/50 text-white backdrop-blur">
                            <MoreHorizontal size={19} />
                          </summary>

                          <div className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1 shadow-xl">
                            <button
                              type="button"
                              disabled={actionId === event._id}
                              onClick={() => requestPublishToggle(event)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                            >
                              {isPublished ? (
                                <EyeOff size={15} />
                              ) : (
                                <Eye size={15} />
                              )}
                              {isPublished ? "Unpublish event" : "Publish event"}
                            </button>

                            <button
                              type="button"
                              disabled={actionId === event._id}
                              onClick={() => requestDelete(event)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                            >
                              <Trash2 size={15} />
                              Delete event
                            </button>
                          </div>
                        </details>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--primary)]">
                        {event.category?.name ?? "Uncategorized"}
                      </p>

                      <h2 className="mt-1 line-clamp-1 text-lg font-semibold">
                        {event.title}
                      </h2>
                    </div>

                    <div className="space-y-2 text-xs text-[var(--muted)]">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(event.eventDate)}
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin size={15} />
                        <span className="line-clamp-1">{event.venue}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Ticket size={15} />
                        {availableTickets} of {totalTickets} tickets available
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                      <div>
                        <p className="text-[10px] text-[var(--muted)]">
                          Starting from
                        </p>
                        <p className="mt-0.5 text-sm font-bold">
                          {formatPrice(lowestPrice)}
                        </p>
                      </div>

                      <Link
                        to={`/dashboard/events/${event._id}/edit`}
                        className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:bg-[var(--surface-secondary)]"
                      >
                        Manage event
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--border)] pt-5">
              <p className="text-xs text-[var(--muted)]">
                Page {pagination.page} of {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-[var(--border)] px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default OrganizerEventsPage;
