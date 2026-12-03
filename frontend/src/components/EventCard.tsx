import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
} from "lucide-react";

import type { EventItem } from "../types/event";

interface EventCardProps {
  event: EventItem;
}

const formatEventDate = (date: string) =>
  new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

const formatEventTime = (date: string) =>
  new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));

const formatEventPrice = (event: EventItem) => {
  if (!event.ticketTypes?.length) return "No tickets listed";

  const lowestPrice = Math.min(
    ...event.ticketTypes.map((ticket) => ticket.price),
  );

  if (lowestPrice === 0) return "Free";

  return `From ${new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(lowestPrice)}`;
};

const EventCard = ({ event }: EventCardProps) => {
  return (
    <article
      className="group overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      <Link to={`/events/${event._id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full items-center justify-center"
              style={{ background: "var(--surface-secondary)" }}
            >
              <CalendarDays
                size={36}
                className="text-[#C6A15B]"
              />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />

          <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {event.category?.name ?? "Uncategorized"}
          </span>

          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-white/70">
                Ticket pricing
              </p>
              <p className="mt-1 text-xl font-extrabold text-white">
                {formatEventPrice(event)}
              </p>
            </div>

            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-all duration-300 group-hover:bg-[#C6A15B]">
              <ArrowUpRight size={19} />
            </span>
          </div>
        </div>

        <div className="p-5">
          <h3 className="line-clamp-1 text-lg font-extrabold tracking-tight">
            {event.title}
          </h3>

          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted">
              <CalendarDays
                size={16}
                className="shrink-0 text-[#B18D4C]"
              />
              <span>
                {formatEventDate(event.eventDate)} ·{" "}
                {formatEventTime(event.eventDate)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted">
              <MapPin
                size={16}
                className="shrink-0 text-[#B18D4C]"
              />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default EventCard;
