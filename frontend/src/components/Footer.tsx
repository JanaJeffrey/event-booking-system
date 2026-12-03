
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import {
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
} from "react-icons/fa6";

const WHATSAPP_LINK =
  "https://wa.me/2349165361515?text=Hello%20Jeffrey%2C%20I%20found%20your%20contact%20details%20on%20Evently.";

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

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="border-t"
      style={{
        background: "var(--surface)",
        borderColor: "var(--border)",
        color: "var(--foreground)",
      }}
    >
      {/* Contact CTA */}
      <div className="container-width py-14 sm:py-16">
        <div className="relative isolate overflow-hidden rounded-[30px] bg-[#171612] px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-[#C6A15B]/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-72 w-72 rounded-full bg-[#C6A15B]/10 blur-[100px]" />

          <div className="flex flex-col justify-between gap-9 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 text-[#E5CE9D]">
                <MessageCircle size={16} />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.22em]">
                  Let's make it happen
                </span>
              </div>

              <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Have an event in mind?
                <span className="block text-[#D8B978]">
                  Let's talk about it.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/60">
                Have a question, an idea, or need help? Get in touch and
                let's make something memorable happen.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-7 py-4 text-sm font-extrabold text-[#17140E] transition-all hover:-translate-y-0.5 hover:bg-[#D8B978]"
              >
                Contact us
                <ArrowRight size={16} />
              </Link>

              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-4 text-sm font-extrabold text-[#171612] transition-all hover:-translate-y-0.5 hover:bg-[#20BD5A]"
              >
                <MessageCircle size={17} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="container-width pb-8">
        <div
          className="grid gap-12 border-b pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]"
          style={{ borderColor: "var(--border)" }}
        >
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A15B] text-lg font-extrabold text-[#17140E]">
                E
              </span>

              <span className="text-2xl font-extrabold tracking-tight">
                event<span className="brand-text">ly.</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
              Discover extraordinary experiences, find events worth
              attending and create memories that last.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-muted">
              <MapPin size={15} className="text-[#B18D4C]" />
              Discover experiences wherever you are.
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border text-base transition-all hover:-translate-y-1 hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#17140E]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-extrabold">Explore</h3>

            <ul className="mt-6 space-y-4 text-sm text-muted">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Discover Events
                </Link>
              </li>
              <li>
                <Link
                  to="/categories"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Account and contact */}
          <div>
            <h3 className="text-sm font-extrabold">Your Account</h3>

            <ul className="mt-6 space-y-4 text-sm text-muted">
              <li>
                <Link
                  to="/login"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  My Dashboard
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="transition-colors hover:text-[#B18D4C]"
                >
                  Become an Organizer
                </Link>
              </li>
            </ul>

            <div className="mt-7 space-y-3">
              <a
                href="mailto:nyigbajeffrey@gmail.com"
                className="flex items-center gap-2 text-xs text-muted transition-colors hover:text-[#B18D4C]"
              >
                <Mail size={15} />
                nyigbajeffrey@gmail.com
              </a>

              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-muted transition-colors hover:text-[#B18D4C]"
              >
                <MessageCircle size={15} />
                0916 536 1515
                <ArrowUpRight size={12} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-5 pt-8 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-muted">
            © {currentYear} Evently. All rights reserved.
          </p>

          <button
            type="button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition-colors hover:text-[#B18D4C]"
          >
            Back to top
            <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
