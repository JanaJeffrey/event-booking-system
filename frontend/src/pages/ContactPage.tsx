
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import {
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
} from "react-icons/fa6";

const EMAIL = "nyigbajeffrey@gmail.com";
const WHATSAPP_NUMBER = "2349165361515";

const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/jeffaustin.44/",
    Icon: FaInstagram,
  },
  {
    label: "X",
    href: "https://x.com/JanaJeffrey01",
    Icon: FaXTwitter,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@jana_jeffrey44",
    Icon: FaTiktok,
  },
  {
    label: "GitHub",
    href: "https://github.com/JanaJeffrey",
    Icon: FaGithub,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/nyigba-jeffrey-23bb993aa/",
    Icon: FaLinkedin,
  },
];

interface ContactFormData {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

const initialForm: ContactFormData = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
};

const ContactPage = () => {
  const [form, setForm] = useState<ContactFormData>(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const updateField = (
    field: keyof ContactFormData,
    value: string,
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSubmitted(false);
  };

  const createMessage = () =>
    `Hello Jeffrey,

I am contacting you through your Evently website.

Name: ${form.fullName}
Email: ${form.email}
Subject: ${form.subject}

Message:
${form.message}`;

  const handleWhatsAppSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const message = encodeURIComponent(createMessage());

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`,
      "_blank",
      "noopener,noreferrer",
    );

    setSubmitted(true);
  };

  const handleEmailSubmit = () => {
    const subject = encodeURIComponent(form.subject);
    const body = encodeURIComponent(createMessage());

    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;

    setSubmitted(true);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition-all placeholder:text-muted focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15";

  const inputStyle = {
    background: "var(--background)",
    borderColor: "var(--border)",
    color: "var(--foreground)",
  };

  return (
    <main
      className="container-width pb-20 pt-24 sm:pt-28"
      style={{ color: "var(--foreground)" }}
    >
      {/* Page heading */}
      <section className="mb-12 max-w-3xl sm:mb-16">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/30 bg-[#C6A15B]/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#B18D4C]">
          <Sparkles size={15} />
          Contact
        </div>

        <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Let's start a
          <span className="block text-[#C6A15B]">
            conversation.
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-sm leading-8 text-muted sm:text-base">
          Have a question, an idea, feedback, or an opportunity?
          I'd love to hear from you. Fill out the form and choose
          how you'd like to send your message.
        </p>
      </section>

      {/* Main contact layout */}
      <section className="grid items-start gap-7 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">

        {/* Contact information */}
        <aside className="space-y-7">
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Get in touch
            </h2>

            <p className="mt-3 text-sm leading-7 text-muted">
              You can reach me through any of the channels below.
              I'll be happy to hear from you.
            </p>
          </div>

          {/* Email */}
          <a
            href={`mailto:${EMAIL}`}
            className="group flex items-center gap-4 rounded-2xl border p-5 transition-all hover:-translate-y-1 hover:border-[#C6A15B]/60"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A15B]/10 text-[#B18D4C]">
              <Mail size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted">
                Email me
              </p>
              <p className="mt-1 break-all text-sm font-bold">
                {EMAIL}
              </p>
            </div>

            <ArrowUpRight
              size={18}
              className="shrink-0 text-muted transition-colors group-hover:text-[#C6A15B]"
            />
          </a>

          {/* WhatsApp */}
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border p-5 transition-all hover:-translate-y-1 hover:border-[#C6A15B]/60"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C6A15B]/10 text-[#B18D4C]">
              <MessageCircle size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-muted">
                WhatsApp
              </p>
              <p className="mt-1 text-sm font-bold">
                0916 536 1515
              </p>
            </div>

            <ArrowUpRight
              size={18}
              className="shrink-0 text-muted transition-colors group-hover:text-[#C6A15B]"
            />
          </a>

          {/* Social links */}
          <div
            className="rounded-2xl border p-6"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <h3 className="text-sm font-extrabold">
              Find me on social media
            </h3>

            <p className="mt-2 text-xs leading-6 text-muted">
              Follow my work and connect with me online.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border text-lg transition-all hover:-translate-y-1 hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#17140E]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Personal note */}
          <div className="rounded-2xl bg-[#171612] p-6">
            <div className="flex items-center gap-2 text-[#D8B978]">
              <Sparkles size={17} />
              <span className="text-xs font-extrabold uppercase tracking-wider">
                Always open to conversations
              </span>
            </div>

            <p className="mt-4 text-sm leading-7 text-white/65">
              Whether it's a question, collaboration, feedback,
              or a new opportunity, don't hesitate to reach out.
            </p>
          </div>
        </aside>

        {/* Contact form */}
        <div
          className="rounded-[28px] border p-6 sm:p-9"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <div className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#B18D4C]">
              Send a message
            </p>

            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Tell me what's on your mind.
            </h2>

            <p className="mt-3 text-sm leading-7 text-muted">
              Complete the form below. You can send your message
              directly through WhatsApp or your email application.
            </p>
          </div>

          <form onSubmit={handleWhatsAppSubmit} className="space-y-5">
            {/* Name and email */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="text-xs font-bold"
                >
                  Full name <span className="text-[#C6A15B]">*</span>
                </label>

                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) =>
                    updateField("fullName", event.target.value)
                  }
                  placeholder="Your full name"
                  className={inputClass}
                  style={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="text-xs font-bold"
                >
                  Email address <span className="text-[#C6A15B]">*</span>
                </label>

                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  placeholder="you@example.com"
                  className={inputClass}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* Subject */}
            <div>
              <label
                htmlFor="contact-subject"
                className="text-xs font-bold"
              >
                Subject <span className="text-[#C6A15B]">*</span>
              </label>

              <input
                id="contact-subject"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={form.subject}
                onChange={(event) =>
                  updateField("subject", event.target.value)
                }
                placeholder="What would you like to discuss?"
                className={inputClass}
                style={inputStyle}
              />
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="contact-message"
                className="text-xs font-bold"
              >
                Your message <span className="text-[#C6A15B]">*</span>
              </label>

              <textarea
                id="contact-message"
                required
                minLength={10}
                maxLength={3000}
                rows={6}
                value={form.message}
                onChange={(event) =>
                  updateField("message", event.target.value)
                }
                placeholder="Write your message here..."
                className={`${inputClass} resize-y`}
                style={inputStyle}
              />

              <p className="mt-2 text-right text-[11px] text-muted">
                {form.message.length}/3000 characters
              </p>
            </div>

            {submitted && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/10 p-4 text-sm"
              >
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-[#B18D4C]"
                />
                <p className="leading-6">
                  Your message has been prepared. Complete the
                  sending process in the app that just opened.
                </p>
              </div>
            )}

            {/* Submission actions */}
            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-5 py-4 text-sm font-extrabold text-[#17140E] transition-all hover:-translate-y-0.5 hover:bg-[#D8B978]"
              >
                <MessageCircle size={17} />
                Send via WhatsApp
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={handleEmailSubmit}
                disabled={
                  !form.fullName.trim() ||
                  !form.email.trim() ||
                  !form.subject.trim() ||
                  !form.message.trim()
                }
                className="inline-flex items-center justify-center gap-2 rounded-full border px-5 py-4 text-sm font-bold transition-all hover:border-[#C6A15B] hover:text-[#B18D4C] disabled:cursor-not-allowed disabled:opacity-40"
                style={{ borderColor: "var(--border)" }}
              >
                <Send size={16} />
                Send via Email
              </button>
            </div>

            <p className="text-center text-xs leading-6 text-muted">
              Your message is prepared using your selected app.
              It is not submitted to a website server.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
};

export default ContactPage;
