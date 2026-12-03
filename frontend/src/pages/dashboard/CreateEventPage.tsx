import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ImagePlus,
  LoaderCircle,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import {
  createEvent,
  uploadEventImage,
  type CreateTicketTypeInput,
} from "../../services/organizerEventService";

interface TicketForm extends CreateTicketTypeInput {
  id: string;
}

const createEmptyTicket = (): TicketForm => ({
  id: crypto.randomUUID(),
  name: "",
  description: "",
  price: 0,
  totalQuantity: 1,
});

const categories = [
  "Music",
  "Technology",
  "Business",
  "Education",
  "Food & Drink",
  "Arts & Culture",
  "Sports",
  "Entertainment",
  "Lifestyle",
  "Other",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export default function CreateEventPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [category, setCategory] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [tickets, setTickets] = useState<TicketForm[]>([
    createEmptyTicket(),
  ]);

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const totalCapacity = tickets.reduce(
    (total, ticket) => total + (Number(ticket.totalQuantity) || 0),
    0
  );

  const updateTicket = (
    id: string,
    field: keyof CreateTicketTypeInput,
    value: string | number
  ) => {
    setTickets((current) =>
      current.map((ticket) =>
        ticket.id === id
          ? { ...ticket, [field]: value }
          : ticket
      )
    );
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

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
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageUrl("");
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

  const handleImageUrlChange = (value: string) => {
    setImageUrl(value);
    setImageFile(null);
    setImagePreview(value);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validateForm = () => {
    if (title.trim().length < 3) {
      return "Event title must contain at least 3 characters.";
    }

    if (description.trim().length < 10) {
      return "Description must contain at least 10 characters.";
    }

    if (venue.trim().length < 2) {
      return "Please enter a valid event venue.";
    }

    if (!category) {
      return "Please select an event category.";
    }

    if (!eventDate || new Date(eventDate).getTime() <= Date.now()) {
      return "Please choose a future event date and time.";
    }

    if (imageUrl && !imageFile) {
      try {
        new URL(imageUrl);
      } catch {
        return "Please enter a valid image URL.";
      }
    }

    if (tickets.length === 0) {
      return "Add at least one ticket type.";
    }

    for (const ticket of tickets) {
      if (ticket.name.trim().length < 2) {
        return "Every ticket type needs a name of at least 2 characters.";
      }

      if (
        !Number.isInteger(ticket.price) ||
        ticket.price < 0
      ) {
        return "Ticket prices must be whole numbers and cannot be negative.";
      }

      if (
        !Number.isInteger(ticket.totalQuantity) ||
        ticket.totalQuantity < 1
      ) {
        return "Every ticket type must have at least one ticket.";
      }
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);

      let finalImageUrl = imageUrl.trim();

      if (imageFile) {
        setIsUploading(true);

        const uploadResponse = await uploadEventImage(imageFile);
        finalImageUrl = uploadResponse.data.imageUrl;

        setIsUploading(false);
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        venue: venue.trim(),
        category,
        eventDate: new Date(eventDate).toISOString(),
        ...(finalImageUrl ? { imageUrl: finalImageUrl } : {}),
        ticketTypes: tickets.map(
          ({ id: _id, ...ticket }) => ({
            ...ticket,
            name: ticket.name.trim(),
            description: ticket.description?.trim() || undefined,
            price: Number(ticket.price),
            totalQuantity: Number(ticket.totalQuantity),
          })
        ),
      };

      await createEvent(payload);

      navigate("/dashboard/events", {
        replace: true,
        state: {
          successMessage: "Your event has been saved as a draft.",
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
          : "Unable to create event. Please try again.";

      setError(message);
    } finally {
      setIsUploading(false);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate("/dashboard/events")}
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted transition hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to events
          </button>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Create an event
          </h1>

          <p className="mt-1 text-sm text-muted">
            Bring people together. Start with the details.
          </p>
        </div>

        <span className="rounded-full border border-gold-border bg-gold-soft px-3 py-1.5 text-xs font-semibold text-foreground">
          Draft mode
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
        >
          {error}
          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="surface rounded-2xl p-5 sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-foreground">
              Basic information
            </h2>
            <p className="mt-1 text-sm text-muted">
              Tell attendees what your event is about.
            </p>
          </div>

          <div className="grid gap-5">
            <label className="grid gap-2 text-sm font-medium text-foreground">
              Event title
              <input
                required
                minLength={3}
                maxLength={150}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. The Lagos Tech Summit 2026"
                className="form-input"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium text-foreground">
              Event description
              <textarea
                required
                minLength={10}
                maxLength={5000}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the event, what attendees should expect, and why they should attend..."
                className="form-input resize-y"
              />
              <span className="text-right text-xs text-muted">
                {description.length}/5000
              </span>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-foreground">
                Category
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="form-input"
                >
                  <option value="">Select category</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-medium text-foreground">
                Venue
                <input
                  required
                  maxLength={200}
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Event location or venue"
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
                  min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                    .toISOString()
                    .slice(0, 16)}
                  className="form-input pl-10"
                />
              </span>
            </label>
          </div>
        </section>

        <section className="surface rounded-2xl p-5 sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-foreground">
              Event cover image
            </h2>
            <p className="mt-1 text-sm text-muted">
              Give your event a memorable first impression.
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
                className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white transition hover:bg-black"
                aria-label="Remove image"
              >
                <X size={17} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-48 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-surface-secondary/60 px-5 py-8 text-center transition hover:border-primary"
            >
              <span className="mb-3 flex size-12 items-center justify-center rounded-xl bg-gold-soft text-foreground">
                <UploadCloud size={23} />
              </span>
              <span className="font-semibold text-foreground">
                Click to upload or drag your image here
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

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium text-muted">
              OR USE AN IMAGE URL
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <label className="grid gap-2 text-sm font-medium text-foreground">
            Image URL
            <input
              type="url"
              value={imageFile ? "" : imageUrl}
              onChange={(e) => handleImageUrlChange(e.target.value)}
              placeholder="https://example.com/event-cover.jpg"
              className="form-input"
            />
          </label>

          <p className="mt-2 text-xs text-muted">
            Uploading an image from your device will automatically take priority over a URL.
          </p>
        </section>

        <section className="surface rounded-2xl p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Ticket types and pricing
              </h2>
              <p className="mt-1 text-sm text-muted">
                Configure the tickets available for this event.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setTickets((current) => [
                  ...current,
                  createEmptyTicket(),
                ])
              }
              disabled={tickets.length >= 20}
              className="inline-flex items-center gap-2 rounded-lg border border-gold-border px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-gold-soft disabled:opacity-50"
            >
              <Plus size={16} />
              Add ticket
            </button>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface-secondary p-4">
              <p className="text-xs text-muted">Ticket categories</p>
              <p className="mt-1 text-xl font-semibold text-foreground">
                {tickets.length}
              </p>
            </div>

            <div className="rounded-xl bg-surface-secondary p-4">
              <p className="text-xs text-muted">Total capacity</p>
              <p className="mt-1 text-xl font-semibold text-foreground">
                {totalCapacity.toLocaleString("en-NG")}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {tickets.map((ticket, index) => (
              <div
                key={ticket.id}
                className="rounded-xl border border-border p-4 sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-foreground">
                    Ticket type {index + 1}
                  </h3>

                  {tickets.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTickets((current) =>
                          current.filter((item) => item.id !== ticket.id)
                        )
                      }
                      className="rounded-lg p-2 text-muted transition hover:bg-red-500/10 hover:text-red-500"
                      aria-label={`Remove ticket type ${index + 1}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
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
                        updateTicket(ticket.id, "name", e.target.value)
                      }
                      placeholder="e.g. Early Bird"
                      className="form-input"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-foreground">
                    Ticket price (₦)
                    <input
                      required
                      type="number"
                      min={0}
                      step={1}
                      value={ticket.price}
                      onChange={(e) =>
                        updateTicket(
                          ticket.id,
                          "price",
                          Number(e.target.value)
                        )
                      }
                      className="form-input"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-foreground sm:col-span-2">
                    Ticket description
                    <input
                      maxLength={500}
                      value={ticket.description || ""}
                      onChange={(e) =>
                        updateTicket(
                          ticket.id,
                          "description",
                          e.target.value
                        )
                      }
                      placeholder="Optional details about this ticket"
                      className="form-input"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-foreground">
                    Available quantity
                    <input
                      required
                      type="number"
                      min={1}
                      step={1}
                      value={ticket.totalQuantity}
                      onChange={(e) =>
                        updateTicket(
                          ticket.id,
                          "totalQuantity",
                          Number(e.target.value)
                        )
                      }
                      className="form-input"
                    />
                  </label>

                  <div className="flex items-end">
                    <div className="w-full rounded-lg bg-surface-secondary px-3 py-2.5">
                      <p className="text-xs text-muted">Ticket value</p>
                      <p className="mt-1 font-semibold text-foreground">
                        {formatCurrency(
                          ticket.price * ticket.totalQuantity
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface/95 p-4 shadow-lg backdrop-blur">
          <div>
            <p className="text-xs text-muted">Total ticket capacity</p>
            <p className="font-semibold text-foreground">
              {totalCapacity.toLocaleString("en-NG")} tickets
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate("/dashboard/events")}
              disabled={isSubmitting}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-secondary"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <ImagePlus size={17} />
              )}

              {isUploading
                ? "Uploading image..."
                : isSubmitting
                  ? "Saving draft..."
                  : "Save as draft"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}