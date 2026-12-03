import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import EventCard from "./EventCard";
import type { EventItem } from "../types/event";
import { getPublishedEvents } from "../services/eventService";

const FeaturedEvents = () => {
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const fetchFeaturedEvents = async () => {
      try {
        const response = await getPublishedEvents({
          limit: 3,
          sort: "date_asc",
        });

        if (!isActive) return;

        setFeaturedEvents(response.data.events);
      } catch (err) {
        if (!isActive) return;

        console.error("Failed to fetch featured events:", err);
        setError("Unable to load featured events.");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchFeaturedEvents();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section id="featured-events" className="py-20 sm:py-24">
      <div className="container-width">
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2 text-[#B18D4C]">
              <Sparkles size={16} />
              <span className="text-xs font-extrabold uppercase tracking-[0.2em]">
                Curated for you
              </span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Events worth <span className="brand-text">showing up for.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Discover handpicked experiences, exciting gatherings
              and unforgettable moments waiting to happen.
            </p>
          </div>

          <a
            href="/events"
            className="group inline-flex w-fit items-center gap-2 text-sm font-extrabold transition-colors hover:text-[#B18D4C]"
          >
            Explore all events
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-2xl border"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--border)",
                }}
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-red-500">
            {error}
          </p>
        ) : featuredEvents.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">
            No upcoming events are available yet.
          </p>
        )}

        <div className="mt-10 flex justify-center lg:hidden">
          <a
            href="/events"
            className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold"
            style={{ borderColor: "var(--border)" }}
          >
            Discover more events
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default FeaturedEvents;
