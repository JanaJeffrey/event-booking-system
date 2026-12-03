
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Ticket,
  UserRound,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  LockKeyhole,
  Minus,
  Plus,
} from "lucide-react";

import ConfirmDialog from "../components/ui/ConfirmDialog";
import { getPublishedEventById } from "../services/eventService";
import { createBooking } from "../services/bookingService";
import { useAuth } from "../context/AuthContext";

import type { EventItem } from "../types/event";
import type { BookingItem } from "../types/booking";

function formatPrice(price: number) {
  if (price === 0) return "Free";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(date));
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "We couldn't complete your booking. Please try again.";
}

function EventDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { user, isLoading: isAuthLoading } = useAuth();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicketId, setSelectedTicketId] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [isBooking, setIsBooking] = useState(false);
  const [bookingConfirmationOpen, setBookingConfirmationOpen] =
    useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] =
    useState<BookingItem | null>(null);

  useEffect(() => {
    let isActive = true;

    const fetchEvent = async () => {
      if (!eventId) {
        setError("Invalid event address.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const response = await getPublishedEventById(eventId);

        if (isActive) {
          setEvent(response.data.event);
        }
      } catch (err) {
        if (!isActive) return;

        console.error("Failed to load event:", err);
        setError(
          "This event could not be found or is no longer available."
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchEvent();

    return () => {
      isActive = false;
    };
  }, [eventId]);

  const availableTickets = useMemo(
    () =>
      event?.ticketTypes.filter(
        (ticket) => ticket.availableQuantity > 0
      ) ?? [],
    [event]
  );

  const selectedTicket = availableTickets.find(
    (ticket) => ticket._id === selectedTicketId
  ) ?? availableTickets[0];

  const totalAmount = selectedTicket
    ? selectedTicket.price * quantity
    : 0;

  const isAttendee = user?.role === "ATTENDEE";
  const canBook = isAttendee && user?.status === "ACTIVE";

  useEffect(() => {
    if (!selectedTicket) {
      setSelectedTicketId("");
      return;
    }

    if (selectedTicketId !== selectedTicket._id) {
      setSelectedTicketId(selectedTicket._id);
      setQuantity(1);
    }
  }, [selectedTicket, selectedTicketId]);

  const handleTicketChange = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setQuantity(1);
    setBookingError("");
    setBookingSuccess(null);
  };

  const handleQuantityChange = (nextQuantity: number) => {
    if (!selectedTicket) return;

    const safeQuantity = Math.max(
      1,
      Math.min(
        selectedTicket.availableQuantity,
        Math.floor(nextQuantity)
      )
    );

    setQuantity(safeQuantity);
    setBookingError("");
    setBookingSuccess(null);
  };

  const handleBooking = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!event || !selectedTicket || !eventId) return;

    if (!canBook) {
      setBookingError(
        "Only active attendee accounts can make bookings."
      );
      return;
    }

    if (
      quantity < 1 ||
      quantity > selectedTicket.availableQuantity
    ) {
      setBookingError(
        "Please select a valid ticket quantity."
      );
      return;
    }

    setBookingError("");
    setBookingConfirmationOpen(true);
  };

  const confirmBooking = async () => {
    if (!event || !selectedTicket || !eventId) {
      setBookingConfirmationOpen(false);
      return;
    }

    if (
      !canBook ||
      quantity < 1 ||
      quantity > selectedTicket.availableQuantity
    ) {
      setBookingConfirmationOpen(false);
      setBookingError(
        "Your booking details are no longer valid. Please review your selection.",
      );
      return;
    }

    try {
      setIsBooking(true);
      setBookingError("");

      const response = await createBooking({
        eventId,
        ticketTypeId: selectedTicket._id,
        quantity,
      });

      setBookingSuccess(response.data.booking);
      setBookingConfirmationOpen(false);
    } catch (err) {
      console.error("Booking failed:", err);
      setBookingError(getErrorMessage(err));
      setBookingConfirmationOpen(false);
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <section
        className="min-h-screen px-5 pb-20 pt-32"
        style={{ background: "var(--background)" }}
      >
        <div className="container-width animate-pulse">
          <div
            className="h-8 w-32 rounded"
            style={{ background: "var(--surface-secondary)" }}
          />
          <div
            className="mt-8 aspect-[16/7] rounded-3xl"
            style={{ background: "var(--surface-secondary)" }}
          />
          <div
            className="mt-8 h-10 w-2/3 rounded"
            style={{ background: "var(--surface-secondary)" }}
          />
          <div
            className="mt-4 h-5 w-1/3 rounded"
            style={{ background: "var(--surface-secondary)" }}
          />
        </div>
      </section>
    );
  }

  if (error || !event) {
    return (
      <section
        className="flex min-h-screen items-center justify-center px-5 py-32"
        style={{
          background: "var(--background)",
          color: "var(--foreground)",
        }}
      >
        <div className="max-w-md text-center">
          <AlertCircle
            size={42}
            className="mx-auto text-[#C6A15B]"
          />

          <h1 className="mt-5 text-2xl font-extrabold">
            Event unavailable
          </h1>

          <p
            className="mt-3 text-sm"
            style={{ color: "var(--muted)" }}
          >
            {error || "We couldn't find this event."}
          </p>

          <Link
            to="/events"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#191814]"
          >
            <ArrowLeft size={17} />
            Back to events
          </Link>
        </div>
      </section>
    );
  }

  const lowestPrice = event.ticketTypes.length
    ? Math.min(...event.ticketTypes.map((ticket) => ticket.price))
    : null;

  return (
    <main
      className="min-h-screen pb-20 pt-28"
      style={{
        background: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <ConfirmDialog
        isOpen={bookingConfirmationOpen}
        title="Confirm your booking?"
        description={`You are about to reserve ${quantity} ${
          quantity === 1 ? "ticket" : "tickets"
        } for "${event.title}". The total is ${formatPrice(totalAmount)}. Please review your selection before continuing.`}
        confirmLabel="Confirm booking"
        cancelLabel="Review selection"
        isLoading={isBooking}
        onConfirm={confirmBooking}
        onClose={() => {
          if (!isBooking) setBookingConfirmationOpen(false);
        }}
      />

      <div className="container-width">
        <Link
          to="/events"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold transition hover:text-[#C6A15B]"
          style={{ color: "var(--muted)" }}
        >
          <ArrowLeft size={17} />
          Back to events
        </Link>

        <div className="relative overflow-hidden rounded-3xl">
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.title}
              className="h-[280px] w-full object-cover sm:h-[400px] lg:h-[480px]"
            />
          ) : (
            <div
              className="flex h-[280px] items-center justify-center sm:h-[400px] lg:h-[480px]"
              style={{ background: "var(--surface-secondary)" }}
            >
              <CalendarDays size={64} className="text-[#C6A15B]" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10">
            <span className="inline-flex rounded-full border border-white/20 bg-black/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md">
              {event.category?.name ?? "Event"}
            </span>

            <h1 className="mt-4 max-w-4xl text-3xl font-extrabold text-white sm:text-5xl">
              {event.title}
            </h1>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="text-2xl font-extrabold">
              About this event
            </h2>

            <p
              className="mt-5 whitespace-pre-line text-base leading-8"
              style={{ color: "var(--muted)" }}
            >
              {event.description}
            </p>

            <div
              className="mt-9 grid gap-5 rounded-2xl border p-6 sm:grid-cols-2"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-1 text-[#C6A15B]" />

                <div>
                  <p className="text-sm font-bold">Date and time</p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    {formatDate(event.eventDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-1 text-[#C6A15B]" />

                <div>
                  <p className="text-sm font-bold">Venue</p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    {event.venue}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <UserRound className="mt-1 text-[#C6A15B]" />

                <div>
                  <p className="text-sm font-bold">Organizer</p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    {event.organizer?.fullName ?? "Event organizer"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Ticket className="mt-1 text-[#C6A15B]" />

                <div>
                  <p className="text-sm font-bold">Starting price</p>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    {lowestPrice === null
                      ? "No tickets listed"
                      : formatPrice(lowestPrice)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <aside>
            <div
              className="rounded-2xl border p-6"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold">
                  Book your tickets
                </h2>

                <Ticket className="text-[#C6A15B]" />
              </div>

              <p
                className="mt-2 text-sm"
                style={{ color: "var(--muted)" }}
              >
                Select your preferred ticket and quantity.
              </p>

              {bookingSuccess ? (
                <div className="mt-6">
                  <div
                    className="rounded-xl border p-5"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--background)",
                    }}
                  >
                    <CheckCircle2
                      size={36}
                      className="text-emerald-500"
                    />

                    <h3 className="mt-4 text-lg font-extrabold">
                      Booking created!
                    </h3>

                    <p
                      className="mt-2 text-sm leading-6"
                      style={{ color: "var(--muted)" }}
                    >
                      Your booking has been created successfully.
                      You can review and confirm it from your bookings
                      dashboard.
                    </p>

                    <div
                      className="mt-5 space-y-3 border-t pt-4 text-sm"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="flex justify-between gap-3">
                        <span style={{ color: "var(--muted)" }}>
                          Reference
                        </span>
                        <span className="font-bold">
                          {bookingSuccess.bookingReference}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span style={{ color: "var(--muted)" }}>
                          Ticket
                        </span>
                        <span className="font-semibold">
                          {bookingSuccess.ticketTypeName}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span style={{ color: "var(--muted)" }}>
                          Quantity
                        </span>
                        <span className="font-semibold">
                          {bookingSuccess.quantity}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span style={{ color: "var(--muted)" }}>
                          Total
                        </span>
                        <span className="font-extrabold text-[#C6A15B]">
                          {formatPrice(bookingSuccess.totalAmount)}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span style={{ color: "var(--muted)" }}>
                          Status
                        </span>
                        <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600">
                          {bookingSuccess.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/dashboard/bookings"
                    className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#C6A15B] px-5 py-3.5 text-sm font-bold text-[#191814] transition hover:bg-[#D7B875]"
                  >
                    View my bookings
                  </Link>

                  <button
                    type="button"
                    onClick={() => setBookingSuccess(null)}
                    className="mt-3 w-full py-2 text-sm font-semibold transition hover:text-[#C6A15B]"
                    style={{ color: "var(--muted)" }}
                  >
                    Book another ticket
                  </button>
                </div>
              ) : availableTickets.length === 0 ? (
                <div
                  className="mt-6 rounded-xl border p-5 text-center"
                  style={{
                    borderColor: "var(--border)",
                    background: "var(--background)",
                  }}
                >
                  <Ticket
                    size={32}
                    className="mx-auto text-[#C6A15B]"
                  />
                  <p className="mt-3 font-bold">
                    Tickets unavailable
                  </p>
                  <p
                    className="mt-2 text-sm"
                    style={{ color: "var(--muted)" }}
                  >
                    There are currently no tickets available for this
                    event.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBooking} className="mt-6">
                  <label
                    htmlFor="ticketType"
                    className="mb-2 block text-sm font-bold"
                  >
                    Ticket type
                  </label>

                  <select
                    id="ticketType"
                    value={selectedTicket?._id ?? ""}
                    onChange={(e) =>
                      handleTicketChange(e.target.value)
                    }
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#C6A15B]"
                    style={{
                      background: "var(--background)",
                      borderColor: "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    {availableTickets.map((ticket) => (
                      <option key={ticket._id} value={ticket._id}>
                        {ticket.name} — {formatPrice(ticket.price)}
                      </option>
                    ))}
                  </select>

                  {selectedTicket?.description && (
                    <p
                      className="mt-2 text-xs leading-5"
                      style={{ color: "var(--muted)" }}
                    >
                      {selectedTicket.description}
                    </p>
                  )}

                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold">
                        Quantity
                      </label>

                      <span
                        className="text-xs"
                        style={{ color: "var(--muted)" }}
                      >
                        {selectedTicket?.availableQuantity ?? 0} available
                      </span>
                    </div>

                    <div
                      className="mt-3 flex items-center justify-between rounded-xl border p-2"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <button
                        type="button"
                        disabled={quantity <= 1}
                        onClick={() =>
                          handleQuantityChange(quantity - 1)
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-lg transition hover:bg-[#C6A15B]/10 disabled:opacity-30"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={17} />
                      </button>

                      <span className="text-lg font-extrabold tabular-nums">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        disabled={
                          !selectedTicket ||
                          quantity >= selectedTicket.availableQuantity
                        }
                        onClick={() =>
                          handleQuantityChange(quantity + 1)
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-lg transition hover:bg-[#C6A15B]/10 disabled:opacity-30"
                        aria-label="Increase quantity"
                      >
                        <Plus size={17} />
                      </button>
                    </div>
                  </div>

                  <div
                    className="mt-6 border-t pt-5"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-sm"
                        style={{ color: "var(--muted)" }}
                      >
                        Price per ticket
                      </span>
                      <span className="text-sm font-semibold">
                        {selectedTicket
                          ? formatPrice(selectedTicket.price)
                          : "—"}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-bold">Total</span>
                      <span className="text-xl font-extrabold text-[#C6A15B]">
                        {formatPrice(totalAmount)}
                      </span>
                    </div>
                  </div>

                  {bookingError && (
                    <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-500">
                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                      />
                      <span>{bookingError}</span>
                    </div>
                  )}

                  {!isAuthLoading && !user && (
                    <div
                      className="mt-5 rounded-xl border p-4"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="flex items-center gap-2 text-sm font-bold">
                        <LockKeyhole
                          size={17}
                          className="text-[#C6A15B]"
                        />
                        Sign in to continue
                      </div>

                      <p
                        className="mt-2 text-xs leading-5"
                        style={{ color: "var(--muted)" }}
                      >
                        You need an attendee account to book tickets.
                      </p>

                      <Link
                        to="/login"
                        className="mt-4 flex w-full items-center justify-center rounded-xl bg-[#C6A15B] px-4 py-3 text-sm font-bold text-[#191814]"
                      >
                        Sign in
                      </Link>
                    </div>
                  )}

                  {!isAuthLoading && user && !canBook && (
                    <div
                      className="mt-5 rounded-xl border p-4"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <p className="text-sm font-bold">
                        Attendee account required
                      </p>
                      <p
                        className="mt-2 text-xs leading-5"
                        style={{ color: "var(--muted)" }}
                      >
                        {user.role === "ORGANIZER_APPLICANT"
                          ? "Your organizer application is awaiting approval. Booking is available to active attendee accounts."
                          : "This account cannot make attendee bookings. Please sign in with an active attendee account."}
                      </p>
                    </div>
                  )}

                  {canBook && (
                    <button
                      type="submit"
                      disabled={
                        isBooking ||
                        !selectedTicket ||
                        selectedTicket.availableQuantity < 1
                      }
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6A15B] px-5 py-4 text-sm font-extrabold text-[#191814] transition hover:bg-[#D7B875] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isBooking ? (
                        <>
                          <LoaderCircle
                            size={18}
                            className="animate-spin"
                          />
                          Creating booking...
                        </>
                      ) : (
                        <>
                          <Ticket size={18} />
                          Book {quantity}{" "}
                          {quantity === 1 ? "ticket" : "tickets"}
                        </>
                      )}
                    </button>
                  )}

                  <p
                    className="mt-4 text-center text-xs leading-5"
                    style={{ color: "var(--muted)" }}
                  >
                    Booking creates a reservation. Payment is not
                    collected through this step.
                  </p>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default EventDetailsPage;
