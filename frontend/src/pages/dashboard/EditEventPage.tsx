
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Info,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import {
  getMyEvents,
  updateEvent,
  uploadEventImage,
} from "../../services/organizerEventService";
import { getActiveCategories } from "../../services/categoryService";

import type { CategoryItem } from "../../types/category";
import type { EventItem } from "../../types/event";

interface TicketDraft {
  id?: string;
  name: string;
  description: string;
  price: string;
  totalQuantity: string;
  availableQuantity: number;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

const toLocalDateTime = (date: string) => {
  const value = new Date(date);
  const offset = value.getTimezoneOffset() * 60000;

  return new Date(value.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const createTicketDraft = (): TicketDraft => ({
  name: "",
  description: "",
  price: "0",
  totalQuantity: "1",
  availableQuantity: 1,
});

export default function EditEventPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [event, setEvent] = useState<EventItem | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [tickets, setTickets] = useState<TicketDraft[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const fetchCategories = async () => {
      try {
        setCategoryError("");

        const response = await getActiveCategories();

        if (!isActive) return;

        setCategories(response.data.categories);
      } catch (err) {
        if (!isActive) return;

        console.error("Failed to fetch categories:", err);
        setCategoryError("Unable to load event categories.");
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

  useEffect(() => {
    const loadEvent = async () => {
      try {
        if (!eventId) {
          throw new Error("Invalid event ID.");
        }

        const response = await getMyEvents({
          page: 1,
          limit: 50,
        });

        const foundEvent = response.data.events.find(
          (item) => item._id === eventId
        );

        if (!foundEvent) {
          throw new Error(
            "Event not found in your managed events."
          );
        }

        setEvent(foundEvent);
        setTitle(foundEvent.title);
        setDescription(foundEvent.description);
        setVenue(foundEvent.venue);
        setCategory(foundEvent.category._id);
        setEventDate(toLocalDateTime(foundEvent.eventDate));
        setImageUrl(foundEvent.imageUrl || "");
        setImagePreview(foundEvent.imageUrl || "");

        setTickets(
          foundEvent.ticketTypes.map((ticket) => ({
            id: ticket._id,
            name: ticket.name,
            description: ticket.description || "",
            price: String(ticket.price),
            totalQuantity: String(ticket.totalQuantity),
            availableQuantity: ticket.availableQuantity,
          }))
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load event."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void loadEvent();
  }, [eventId]);

  const handleImageChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPG, PNG, WebP or AVIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5MB.");
      return;
    }

    setError("");

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview("");
    setImageUrl("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateTicket = (
    index: number,
    field: keyof TicketDraft,
    value: string
  ) => {
    setTickets((current) =>
      current.map((ticket, ticketIndex) =>
        ticketIndex === index
          ? { ...ticket, [field]: value }
          : ticket
      )
    );
  };

  const addTicket = () => {
    if (tickets.length >= 20) {
      setError("An event cannot have more than 20 ticket types.");
      return;
    }

    setError("");
    setTickets((current) => [
      ...current,
      createTicketDraft(),
    ]);
  };

  const removeTicket = (index: number) => {
    if (tickets.length <= 1) {
      setError("An event must have at least one ticket type.");
      return;
    }

    setError("");
    setTickets((current) =>
      current.filter((_, ticketIndex) => ticketIndex !== index)
    );
  };

  const validateTickets = (): boolean => {
    if (tickets.length === 0) {
      setError("An event must have at least one ticket type.");
      return false;
    }

    const names = tickets.map((ticket) =>
      ticket.name.trim().toLowerCase()
    );

    if (names.some((name) => name.length < 2)) {
      setError("Every ticket name must contain at least 2 characters.");
      return false;
    }

    if (new Set(names).size !== names.length) {
      setError("Ticket type names must be unique.");
      return false;
    }

    for (const ticket of tickets) {
      const price = Number(ticket.price);
      const quantity = Number(ticket.totalQuantity);

      if (
        ticket.price.trim() === "" ||
        !Number.isSafeInteger(price) ||
        price < 0
      ) {
        setError(
          `Enter a valid whole-number price for "${ticket.name}".`
        );
        return false;
      }

      if (
        ticket.totalQuantity.trim() === "" ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        setError(
          `Enter a valid ticket quantity for "${ticket.name}".`
        );
        return false;
      }

      const committed =
        ticket.totalQuantity === ""
          ? 0
          : ticket.id
            ? Math.max(
                0,
                Number(
                  event?.ticketTypes.find(
                    (existing) => existing._id === ticket.id
                  )?.totalQuantity ?? 0
                ) -
                  ticket.availableQuantity
              )
            : 0;

      if (quantity < committed) {
        setError(
          `"${ticket.name}" cannot be reduced below ${committed} committed tickets.`
        );
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    if (!eventId) {
      setError("Invalid event ID.");
      return;
    }

    if (title.trim().length < 3) {
      setError("Event title must contain at least 3 characters.");
      return;
    }

    if (description.trim().length < 10) {
      setError("Description must contain at least 10 characters.");
      return;
    }

    if (!venue.trim() || !category || !eventDate) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !categoriesLoading &&
      !categoryError &&
      !categories.some((item) => item._id === category)
    ) {
      setError("Select an active event category.");
      return;
    }

    if (new Date(eventDate).getTime() <= Date.now()) {
      setError("Event date must be in the future.");
      return;
    }

    if (!validateTickets()) return;

    try {
      setIsSaving(true);

      let finalImageUrl = imageUrl;

      if (imageFile) {
        const uploadResponse =
          await uploadEventImage(imageFile);

        finalImageUrl = uploadResponse.data.imageUrl;
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        venue: venue.trim(),
        category,
        eventDate: new Date(eventDate).toISOString(),
        imageUrl: finalImageUrl,
        ticketTypes: tickets.map((ticket) => ({
          ...(ticket.id ? { id: ticket.id } : {}),
          name: ticket.name.trim(),
          ...(ticket.description.trim()
            ? { description: ticket.description.trim() }
            : {}),
          price: Number(ticket.price),
          totalQuantity: Number(ticket.totalQuantity),
        })),
      };

      await updateEvent(eventId, payload);

      navigate("/dashboard/events", {
        replace: true,
        state: {
          successMessage: "Event updated successfully.",
        },
      });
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
          : err instanceof Error
            ? err.message
            : "Unable to update event. Please try again.";

      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          className="animate-spin text-primary"
          size={30}
        />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="surface rounded-2xl p-8 text-center">
        <h2 className="text-lg font-semibold text-foreground">
          Unable to load event
        </h2>

        <p className="mt-2 text-sm text-muted">{error}</p>

        <button
          type="button"
          onClick={() => navigate("/dashboard/events")}
          className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Back to events
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <div>
        <button
          type="button"
          onClick={() => navigate("/dashboard/events")}
          className="mb-3 inline-flex items-center gap-2 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to events
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Edit event
            </h1>

            <p className="mt-1 text-sm text-muted">
              Update the details and ticket configuration of {event.title}.
            </p>
          </div>

          <span className="rounded-full border border-gold-border bg-gold-soft px-3 py-1.5 text-xs font-semibold text-foreground">
            {event.status}
          </span>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* EVENT INFORMATION */}
        <section className="surface space-y-5 rounded-2xl p-5 sm:p-7">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Event information
            </h2>

            <p className="mt-1 text-sm text-muted">
              Keep your event information accurate and up to date.
            </p>
          </div>

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Event title
            <input
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Description
            <textarea
              required
              minLength={10}
              maxLength={5000}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-input resize-y"
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium text-foreground">
              Category
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={categoriesLoading}
                className="form-input"
              >
                <option value="">Select category</option>

                {event.category &&
                  !categories.some(
                    (item) => item._id === event.category._id
                  ) && (
                    <option value={event.category._id} disabled>
                      {event.category.name} (inactive)
                    </option>
                  )}

                {categories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
              {categoryError && (
                <span className="text-xs text-red-500">
                  {categoryError}
                </span>
              )}
            </label>

            <label className="grid gap-2 text-sm font-medium text-foreground">
              Venue
              <input
                required
                maxLength={200}
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="form-input"
              />
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Event date and time
            <span className="relative">
              <CalendarDays
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                required
                type="datetime-local"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="form-input pl-10"
              />
            </span>
          </label>
        </section>

        {/* EVENT IMAGE */}
        <section className="surface space-y-5 rounded-2xl p-5 sm:p-7">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Event cover image
            </h2>

            <p className="mt-1 text-sm text-muted">
              Replace the existing cover or remove it.
            </p>
          </div>

          {imagePreview ? (
            <div className="relative overflow-hidden rounded-xl border border-border">
              <img
                src={imagePreview}
                alt="Event cover preview"
                className="h-56 w-full object-cover"
              />

              <button
                type="button"
                onClick={removeImage}
                aria-label="Remove image"
                className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white hover:bg-black"
              >
                <X size={17} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-44 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-surface-secondary/60 p-6 text-center transition hover:border-primary"
            >
              <UploadCloud size={28} className="mb-3 text-muted" />

              <span className="font-semibold text-foreground">
                Upload an event cover
              </span>

              <span className="mt-2 text-xs text-muted">
                JPG, PNG, WebP or AVIF · Maximum 5MB
              </span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleImageChange}
            className="hidden"
          />

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Or enter an image URL
            <input
              type="url"
              value={imageFile ? "" : imageUrl}
              onChange={(e) => {
                const value = e.target.value;

                if (imagePreview.startsWith("blob:")) {
                  URL.revokeObjectURL(imagePreview);
                }

                setImageUrl(value);
                setImageFile(null);
                setImagePreview(value);

                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              placeholder="https://example.com/event-cover.jpg"
              className="form-input"
            />
          </label>
        </section>

        {/* TICKET MANAGEMENT */}
        <section className="surface space-y-5 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Ticket management
              </h2>

              <p className="mt-1 text-sm text-muted">
                Edit existing tickets or create additional ticket categories.
              </p>
            </div>

            <button
              type="button"
              onClick={addTicket}
              disabled={tickets.length >= 20}
              className="inline-flex items-center gap-2 rounded-lg border border-gold-border bg-gold-soft px-3.5 py-2 text-sm font-semibold text-foreground transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              Add ticket
            </button>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-gold-border bg-gold-soft/50 p-4">
            <Info
              size={18}
              className="mt-0.5 shrink-0 text-primary"
            />

            <div className="text-xs leading-relaxed text-foreground">
              <p className="font-semibold">Important inventory information</p>

              <p className="mt-1 text-muted">
                Committed tickets cannot be removed from inventory by reducing
                the total quantity. Ticket types with existing booking history
                cannot be deleted. Existing bookings retain their original
                ticket names and prices.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {tickets.map((ticket, index) => {
              const originalTicket = ticket.id
                ? event.ticketTypes.find(
                    (item) => item._id === ticket.id
                  )
                : undefined;

              const committedQuantity = originalTicket
                ? originalTicket.totalQuantity -
                  originalTicket.availableQuantity
                : 0;

              return (
                <div
                  key={ticket.id || `new-ticket-${index}`}
                  className="rounded-xl border border-border bg-surface-secondary/50 p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-gold-soft text-sm font-bold text-foreground">
                        {index + 1}
                      </span>

                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          {ticket.id ? "Existing ticket" : "New ticket"}
                        </h3>

                        <p className="text-xs text-muted">
                          {ticket.id
                            ? "Changes apply to future bookings"
                            : "New ticket category"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeTicket(index)}
                      disabled={tickets.length <= 1}
                      aria-label={`Remove ticket ${index + 1}`}
                      title="Remove ticket"
                      className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-2 text-sm font-medium text-foreground">
                      Ticket name
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        value={ticket.name}
                        onChange={(e) =>
                          updateTicket(index, "name", e.target.value)
                        }
                        placeholder="e.g. VIP, Regular, Early Bird"
                        className="form-input"
                      />
                    </label>

                    <label className="grid gap-2 text-sm font-medium text-foreground">
                      Price (NGN)
                      <input
                        required
                        type="number"
                        min={0}
                        step={1}
                        value={ticket.price}
                        onChange={(e) =>
                          updateTicket(index, "price", e.target.value)
                        }
                        className="form-input"
                      />
                    </label>

                    <label className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2">
                      Description
                      <textarea
                        maxLength={500}
                        rows={2}
                        value={ticket.description}
                        onChange={(e) =>
                          updateTicket(
                            index,
                            "description",
                            e.target.value
                          )
                        }
                        placeholder="Describe what this ticket includes (optional)"
                        className="form-input resize-y"
                      />
                    </label>

                    <label className="grid gap-2 text-sm font-medium text-foreground">
                      Total ticket quantity
                      <input
                        required
                        type="number"
                        min={Math.max(1, committedQuantity)}
                        step={1}
                        value={ticket.totalQuantity}
                        onChange={(e) =>
                          updateTicket(
                            index,
                            "totalQuantity",
                            e.target.value
                          )
                        }
                        className="form-input"
                      />
                    </label>

                    <div className="flex flex-col justify-end gap-1 rounded-lg border border-border bg-surface p-3">
                      <span className="text-xs text-muted">
                        Current inventory
                      </span>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {ticket.id
                            ? `${ticket.availableQuantity.toLocaleString("en-NG")} available`
                            : "New ticket"}
                        </span>

                        {ticket.id && (
                          <span className="text-xs text-muted">
                            {committedQuantity.toLocaleString("en-NG")} committed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <span className="text-xs text-muted">
                      {ticket.id
                        ? "Existing bookings keep their original price."
                        : "This ticket will be available after saving."}
                    </span>

                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency(
                        Number(ticket.price) >= 0
                          ? Number(ticket.price)
                          : 0
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
            <span className="text-sm text-muted">
              {tickets.length} of 20 ticket types
            </span>

            <span className="text-sm font-semibold text-foreground">
              {tickets.reduce(
                (total, ticket) =>
                  total +
                  (Number(ticket.totalQuantity) || 0),
                0
              ).toLocaleString("en-NG")}{" "}
              total tickets
            </span>
          </div>
        </section>

        {/* SAVE ACTIONS */}
        <div className="sticky bottom-3 z-10 flex justify-end gap-3 rounded-2xl border border-border bg-surface/95 p-4 shadow-lg backdrop-blur">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => navigate("/dashboard/events")}
            className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-secondary"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-60"
          >
            {isSaving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {isSaving ? "Saving changes..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
