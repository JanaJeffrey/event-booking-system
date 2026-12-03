
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  CalendarDays,
  SlidersHorizontal,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import { getActiveCategories } from "../services/categoryService";
import { getPublishedEvents } from "../services/eventService";
import type { CategoryItem } from "../types/category";
import type {
  EventItem,
  EventPagination,
} from "../types/event";

type DateFilter = "any" | "this-month" | "next-month";
type SortOption = "date_asc" | "date_desc" | "newest";

function getDateRange(filter: DateFilter) {
  if (filter === "any") return {};

  const now = new Date();

  const year =
    filter === "this-month"
      ? now.getFullYear()
      : now.getMonth() === 11
        ? now.getFullYear() + 1
        : now.getFullYear();

  const month =
    filter === "this-month"
      ? now.getMonth()
      : (now.getMonth() + 1) % 12;

  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);

  return {
    dateFrom: start.toISOString(),
    dateTo: end.toISOString(),
  };
}

function formatEventDate(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function formatEventTime(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatEventPrice(event: EventItem) {
  if (!event.ticketTypes.length) return "No tickets listed";

  const lowestPrice = Math.min(
    ...event.ticketTypes.map((ticket) => ticket.price),
  );

  if (lowestPrice === 0) return "Free";

  return `From ${new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(lowestPrice)}`;
}

function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [pagination, setPagination] =
    useState<EventPagination | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") ?? "",
  );

  const [location, setLocation] = useState(
    searchParams.get("location") ?? "",
  );

  const [appliedSearchTerm, setAppliedSearchTerm] = useState(
    searchParams.get("search") ?? "",
  );

  const [appliedLocation, setAppliedLocation] = useState(
    searchParams.get("location") ?? "",
  );

  const [refreshKey, setRefreshKey] = useState(0);

  const [activeCategory, setActiveCategory] = useState(
    searchParams.get("category") ?? "",
  );

  const [dateFilter, setDateFilter] =
    useState<DateFilter>("any");

  const [sortBy, setSortBy] =
    useState<SortOption>("date_asc");

  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const response = await getActiveCategories();

        if (!isActive) return;

        setCategories(response.data.categories);
      } catch (error) {
        if (!isActive) return;

        console.error("Failed to fetch categories:", error);
        setCategoryError("Unable to load categories.");
      } finally {
        if (isActive) {
          setCategoriesLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      isActive = false;
    };
  }, []);

  // Fetch events whenever server-supported filters change.
  useEffect(() => {
    let isActive = true;

    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        setError("");

        const dateRange = getDateRange(dateFilter);

        const response = await getPublishedEvents({
          search:
            appliedSearchTerm.trim() ||
            appliedLocation.trim() ||
            undefined,
          category: activeCategory || undefined,
          ...dateRange,
          page,
          limit: 9,
          sort: sortBy,
        });

        if (!isActive) return;

        setEvents(response.data.events);
        setPagination(response.data.pagination);
      } catch (err: unknown) {
        if (!isActive) return;

        console.error("Failed to fetch events:", err);

        setError(
          "We couldn't load events right now. Please try again.",
        );

        setEvents([]);
        setPagination(null);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchEvents();

    return () => {
      isActive = false;
    };
  }, [
    appliedSearchTerm,
    appliedLocation,
    activeCategory,
    dateFilter,
    sortBy,
    page,
    refreshKey,
  ]);

  // Location is additionally checked against the venue on the
  // currently fetched page until the backend supports a separate
  // location query parameter.
  const displayedEvents = useMemo(() => {
    if (!appliedLocation.trim() || appliedSearchTerm.trim()) {
      return events;
    }

    return events.filter((event) =>
      event.venue
        .toLowerCase()
        .includes(appliedLocation.trim().toLowerCase()),
    );
  }, [events, appliedLocation, appliedSearchTerm]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedSearchTerm(searchTerm.trim());
    setAppliedLocation(location.trim());

    const params = new URLSearchParams();

    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (activeCategory) {
      params.set("category", activeCategory);
    }

    setPage(1);
    setSearchParams(params);
  };

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
    setPage(1);

    const params = new URLSearchParams(searchParams);

    if (!categoryId) {
      params.delete("category");
    } else {
      params.set("category", categoryId);
    }

    setSearchParams(params);
  };

  const handleReset = () => {
    setSearchTerm("");
    setLocation("");
    setAppliedSearchTerm("");
    setAppliedLocation("");
    setActiveCategory("");
    setDateFilter("any");
    setSortBy("date_asc");
    setPage(1);
    setSearchParams({});
  };

  return (
    <div
      className="min-h-screen pb-20 pt-32"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="container-width">

        {/* Page heading */}
        <div className="mb-10 max-w-2xl">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#B18D4C]">
            <span className="h-px w-8 bg-[#C6A15B]" />
            THE EVENT DIRECTORY
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Find your next
            <span className="block brand-text">
              great experience.
            </span>
          </h1>

          <p
            className="mt-4 max-w-xl text-base leading-7"
            style={{ color: "var(--muted)" }}
          >
            Discover unforgettable experiences, connect with people,
            and find events worth looking forward to.
          </p>
        </div>

        {/* Search panel */}
        <form
          onSubmit={handleSearch}
          className="mb-10 grid gap-3 rounded-2xl border p-4 shadow-sm md:grid-cols-[1fr_1fr_auto]"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div
            className="flex items-center gap-3 rounded-xl px-3 py-3"
            style={{ backgroundColor: "var(--surface-secondary)" }}
          >
            <Search size={19} className="text-[#B18D4C]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events..."
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>

          <div
            className="flex items-center gap-3 rounded-xl px-3 py-3"
            style={{ backgroundColor: "var(--surface-secondary)" }}
          >
            <MapPin size={19} className="text-[#B18D4C]" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or location"
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#C6A15B] px-7 py-3 text-sm font-bold text-[#191814] transition hover:bg-[#D8B978]"
          >
            <Search size={17} />
            Search events
          </button>
        </form>

        {/* Category navigation */}
        <div className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Browse categories</h2>
            <span
              className="text-xs"
              style={{ color: "var(--muted)" }}
            >
              Find what interests you
            </span>
          </div>

          {categoriesLoading ? (
            <div className="flex gap-3 overflow-hidden pb-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-11 w-32 shrink-0 animate-pulse rounded-full"
                  style={{ backgroundColor: "var(--surface-secondary)" }}
                />
              ))}
            </div>
          ) : categoryError ? (
            <p className="text-sm text-red-500">{categoryError}</p>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-3">
              <button
                type="button"
                onClick={() => handleCategoryChange("")}
                className="shrink-0 rounded-full border px-5 py-3 text-sm font-semibold transition"
                style={{
                  backgroundColor: !activeCategory
                    ? "var(--gold-soft)"
                    : "var(--surface)",
                  borderColor: !activeCategory
                    ? "var(--gold-border)"
                    : "var(--border)",
                  color: "var(--foreground)",
                }}
              >
                All Events
              </button>

              {categories.map((category) => {
                const isActive = activeCategory === category._id;

                return (
                  <button
                    key={category._id}
                    type="button"
                    onClick={() => handleCategoryChange(category._id)}
                    className="flex shrink-0 items-center gap-3 rounded-full border px-5 py-3 text-sm font-semibold transition"
                    style={{
                      backgroundColor: isActive
                        ? "var(--gold-soft)"
                        : "var(--surface)",
                      borderColor: isActive
                        ? "var(--gold-border)"
                        : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    {category.name}

                    <span
                      className="text-xs"
                      style={{ color: "var(--muted)" }}
                    >
                      {category.eventCount}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Advanced filters */}
        <div
          className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border p-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex items-center gap-2 pr-2 text-sm font-bold">
            <SlidersHorizontal
              size={17}
              className="text-[#B18D4C]"
            />
            Refine results
          </div>

          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value as DateFilter);
              setPage(1);
            }}
            className="rounded-xl border px-4 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <option value="any">Any date</option>
            <option value="this-month">This month</option>
            <option value="next-month">Next month</option>
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="ml-auto rounded-xl px-4 py-2.5 text-sm font-semibold transition hover:bg-[var(--surface-secondary)]"
            style={{ color: "var(--primary)" }}
          >
            Reset filters
          </button>
        </div>

        {/* Results heading and sorting */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">
              Explore experiences
            </h2>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--muted)" }}
            >
              {isLoading
                ? "Finding events..."
                : `Showing ${displayedEvents.length} events on this page`}
              {pagination && ` · ${pagination.total} total`}
            </p>
          </div>

          <div
            className="flex items-center gap-3 rounded-xl border px-4 py-2.5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <SlidersHorizontal
              size={16}
              className="text-[#B18D4C]"
            />

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setPage(1);
              }}
              className="bg-transparent text-sm font-semibold outline-none"
              style={{ color: "var(--foreground)" }}
            >
              <option value="date_asc">Date: Soonest first</option>
              <option value="date_desc">Date: Latest first</option>
              <option value="newest">Recently added</option>
            </select>
          </div>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="aspect-[16/10]"
                  style={{ backgroundColor: "var(--surface-secondary)" }}
                />
                <div className="space-y-4 p-5">
                  <div
                    className="h-3 w-24 rounded"
                    style={{ backgroundColor: "var(--surface-secondary)" }}
                  />
                  <div
                    className="h-5 w-3/4 rounded"
                    style={{ backgroundColor: "var(--surface-secondary)" }}
                  />
                  <div
                    className="h-4 w-1/2 rounded"
                    style={{ backgroundColor: "var(--surface-secondary)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div
            className="rounded-2xl border px-6 py-16 text-center"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <h3 className="text-lg font-bold">
              Unable to load events
            </h3>
            <p
              className="mt-2 text-sm"
              style={{ color: "var(--muted)" }}
            >
              {error}
            </p>
            <button
              type="button"
              onClick={() => setRefreshKey((current) => current + 1)}
              className="mt-5 rounded-xl bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#191814]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Event cards */}
        {!isLoading && !error && displayedEvents.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedEvents.map((event) => (
              <article
                key={event._id}
                className="group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <Link to={`/events/${event._id}`} className="block">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center"
                        style={{
                          backgroundColor: "var(--surface-secondary)",
                        }}
                      >
                        <Sparkles
                          size={36}
                          className="text-[#C6A15B]"
                        />
                      </div>
                    )}

                    <div className="absolute bottom-4 right-4 rounded-lg bg-white px-3 py-2 text-sm font-extrabold text-[#191814] shadow">
                      {formatEventPrice(event)}
                    </div>
                  </div>

                  <div className="p-5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#B18D4C]">
                      {event.category?.name ?? "Uncategorized"}
                    </span>

                    <h3 className="mt-2 min-h-[52px] text-lg font-bold leading-6 transition group-hover:text-[#B18D4C]">
                      {event.title}
                    </h3>

                    <div
                      className="mt-4 space-y-3 border-t pt-4 text-sm"
                      style={{
                        borderColor: "var(--border)",
                        color: "var(--muted)",
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={16}
                          className="shrink-0 text-[#B18D4C]"
                        />
                        {formatEventDate(event.eventDate)} ·{" "}
                        {formatEventTime(event.eventDate)}
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin
                          size={16}
                          className="shrink-0 text-[#B18D4C]"
                        />
                        {event.venue}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-sm font-bold">
                        View event
                      </span>

                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-full border transition group-hover:bg-[#C6A15B] group-hover:text-[#191814]"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <ArrowUpRight size={17} />
                      </span>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && displayedEvents.length === 0 && (
          <div
            className="rounded-2xl border py-20 text-center"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <Sparkles
              size={32}
              className="mx-auto text-[#C6A15B]"
            />
            <h3 className="mt-4 text-lg font-bold">
              No events found
            </h3>
            <p
              className="mt-2 text-sm"
              style={{ color: "var(--muted)" }}
            >
              Try adjusting your search or filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 text-sm font-bold text-[#B18D4C]"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !error && pagination && pagination.totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
              className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span
              className="text-sm font-semibold"
              style={{ color: "var(--muted)" }}
            >
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((current) => current + 1)}
              className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default EventsPage;
