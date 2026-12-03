
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  Building2,
  Phone,
  Globe,
  } from "lucide-react";
import api from "../lib/api";

type RegistrationRole = "ATTENDEE" | "ORGANIZER";

interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      fullName: string;
      email: string;
      role: "ATTENDEE" | "ORGANIZER_APPLICANT";
      status: string;
    };
    requiresApproval: boolean;
  };
}

function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [role, setRole] = useState<RegistrationRole>("ATTENDEE");

  const [organizationName, setOrganizationName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [experience, setExperience] = useState("");
  const [reason, setReason] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (role === "ORGANIZER") {
      if (!phone.trim() || !experience.trim() || !reason.trim()) {
        setError("Please complete all required organizer application fields.");
        return;
      }

      if (experience.trim().length < 10 || reason.trim().length < 10) {
        setError(
          "Please provide at least 10 characters for your experience and application reason.",
        );
        return;
      }
    }

    try {
      setIsLoading(true);

      const response = await api.post<RegisterResponse>("/auth/register", {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === "ORGANIZER"
          ? {
              organizationName: organizationName.trim() || undefined,
              phone: phone.trim(),
              website: website.trim() || undefined,
              experience: experience.trim(),
              reason: reason.trim(),
            }
          : {}),
      });

      if (response.data.data.requiresApproval) {
        setApplicationSubmitted(true);
        return;
      }

      navigate("/dashboard", { replace: true });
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
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Unable to create your account. Please try again.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (applicationSubmitted) {
    return (
      <div className="py-8 text-center">
        <div
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: "var(--gold-soft)",
            color: "var(--primary)",
          }}
        >
          <Clock3 size={30} />
        </div>

        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#B18D4C]">
          APPLICATION RECEIVED
        </p>

        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          You're one step closer.
        </h2>

        <p
          className="mx-auto mt-4 max-w-md text-sm leading-7"
          style={{ color: "var(--muted)" }}
        >
          Your organizer application has been submitted successfully.
          Our admin team will review your application and notify you
          once a decision has been made.
        </p>

        <div
          className="mx-auto mt-7 max-w-md rounded-2xl border p-5 text-left"
          style={{
            backgroundColor: "var(--surface-secondary)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="text-[#B18D4C]" />
            <p className="text-sm font-bold">Application submitted</p>
          </div>

          <div className="my-4 border-t" style={{ borderColor: "var(--border)" }} />

          <div className="flex items-center gap-3">
            <Clock3 size={20} style={{ color: "var(--muted)" }} />
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Awaiting admin review
            </p>
          </div>
        </div>

        <p
          className="mt-6 text-sm"
          style={{ color: "var(--muted)" }}
        >
          You won't be able to access the organizer dashboard until
          your application is approved.
        </p>

        <Link
          to="/login"
          className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#C6A15B] px-6 text-sm font-extrabold text-[#191814] transition hover:bg-[#D8B978]"
        >
          Continue to sign in
          <ArrowRight size={17} />
        </Link>

        <Link
          to="/"
          className="mt-5 block text-center text-xs font-semibold transition hover:text-[#B18D4C]"
          style={{ color: "var(--muted)" }}
        >
          ← Back to Evently homepage
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-7">
        <div
          className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: "var(--gold-soft)",
            color: "var(--primary)",
          }}
        >
          <UserRound size={22} />
        </div>

        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#B18D4C]">
          JOIN THE EXPERIENCE
        </p>

        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Create your account.
        </h2>

        <p
          className="mt-3 text-sm leading-7"
          style={{ color: "var(--muted)" }}
        >
          Discover events, secure your tickets and make room
          for experiences worth remembering.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--surface-secondary)",
            borderColor: "#C87965",
            color: "var(--foreground)",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold">
            I want to join Evently as
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setRole("ATTENDEE");
                setError("");
              }}
              className="rounded-xl border p-4 text-left transition"
              style={{
                borderColor:
                  role === "ATTENDEE" ? "var(--primary)" : "var(--border)",
                backgroundColor:
                  role === "ATTENDEE" ? "var(--gold-soft)" : "var(--surface)",
              }}
            >
              <UserRound
                size={20}
                style={{ color: "var(--primary)" }}
              />
              <p className="mt-3 text-sm font-bold">Attendee</p>
              <p
                className="mt-1 text-xs leading-5"
                style={{ color: "var(--muted)" }}
              >
                Discover and book events
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setRole("ORGANIZER");
                setError("");
              }}
              className="rounded-xl border p-4 text-left transition"
              style={{
                borderColor:
                  role === "ORGANIZER" ? "var(--primary)" : "var(--border)",
                backgroundColor:
                  role === "ORGANIZER" ? "var(--gold-soft)" : "var(--surface)",
              }}
            >
              <Building2
                size={20}
                style={{ color: "var(--primary)" }}
              />
              <p className="mt-3 text-sm font-bold">Organizer</p>
              <p
                className="mt-1 text-xs leading-5"
                style={{ color: "var(--muted)" }}
              >
                Create and manage events
              </p>
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="fullName"
            className="mb-2 block text-sm font-semibold"
          >
            Full name
          </label>

          <div
            className="flex items-center gap-3 rounded-xl border px-4 transition focus-within:border-[#C6A15B]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <UserRound size={18} style={{ color: "var(--muted)" }} />
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="h-13 w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold"
          >
            Email address
          </label>

          <div
            className="flex items-center gap-3 rounded-xl border px-4 transition focus-within:border-[#C6A15B]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <Mail size={18} style={{ color: "var(--muted)" }} />
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-13 w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>
        </div>

        {role === "ORGANIZER" && (
          <>
            <div className="border-t pt-5" style={{ borderColor: "var(--border)" }}>
              <p className="mb-1 text-sm font-bold">Organizer information</p>
              <p className="text-xs leading-5" style={{ color: "var(--muted)" }}>
                Tell us a little about yourself and the events you intend to organize.
              </p>
            </div>

            <div>
              <label
                htmlFor="organizationName"
                className="mb-2 block text-sm font-semibold"
              >
                Organization name <span style={{ color: "var(--muted)" }}>(optional)</span>
              </label>
              <div
                className="flex items-center gap-3 rounded-xl border px-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <Building2 size={18} style={{ color: "var(--muted)" }} />
                <input
                  id="organizationName"
                  type="text"
                  maxLength={120}
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="Your company or organization"
                  className="h-13 w-full bg-transparent text-sm outline-none"
                  style={{ color: "var(--foreground)" }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold"
              >
                Phone number
              </label>
              <div
                className="flex items-center gap-3 rounded-xl border px-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <Phone size={18} style={{ color: "var(--muted)" }} />
                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your contact number"
                  className="h-13 w-full bg-transparent text-sm outline-none"
                  style={{ color: "var(--foreground)" }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="website"
                className="mb-2 block text-sm font-semibold"
              >
                Website <span style={{ color: "var(--muted)" }}>(optional)</span>
              </label>
              <div
                className="flex items-center gap-3 rounded-xl border px-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <Globe size={18} style={{ color: "var(--muted)" }} />
                <input
                  id="website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className="h-13 w-full bg-transparent text-sm outline-none"
                  style={{ color: "var(--foreground)" }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="experience"
                className="mb-2 block text-sm font-semibold"
              >
                Event organizing experience
              </label>
              <textarea
                id="experience"
                required
                minLength={10}
                maxLength={2000}
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Tell us about your experience organizing events..."
                className="w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#C6A15B]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="reason"
                className="mb-2 block text-sm font-semibold"
              >
                Why do you want to become an organizer?
              </label>
              <textarea
                id="reason"
                required
                minLength={10}
                maxLength={2000}
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain what you plan to organize on Evently..."
                className="w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[#C6A15B]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              />
            </div>

            <div
              className="rounded-xl border p-4 text-xs leading-6"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--border)",
                color: "var(--muted)",
              }}
            >
              Organizer accounts require admin approval. You will receive
              access to organizer features only after your application
              has been approved.
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold"
          >
            Password
          </label>

          <div
            className="flex items-center gap-3 rounded-xl border px-4 transition focus-within:border-[#C6A15B]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <LockKeyhole size={18} style={{ color: "var(--muted)" }} />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="h-13 w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="shrink-0"
              style={{ color: "var(--muted)" }}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-2 block text-sm font-semibold"
          >
            Confirm password
          </label>

          <div
            className="flex items-center gap-3 rounded-xl border px-4 transition focus-within:border-[#C6A15B]"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <LockKeyhole size={18} style={{ color: "var(--muted)" }} />
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter your password again"
              className="h-13 w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="shrink-0"
              style={{ color: "var(--muted)" }}
            >
              {showConfirmPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#C6A15B] px-5 text-sm font-extrabold text-[#191814] transition hover:bg-[#D8B978] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading
            ? "Submitting..."
            : role === "ORGANIZER"
              ? "Submit organizer application"
              : "Create my account"}
          {!isLoading && <ArrowRight size={18} />}
        </button>
      </form>

      <div
        className="my-6 border-t"
        style={{ borderColor: "var(--border)" }}
      />

      <p
        className="text-center text-sm"
        style={{ color: "var(--muted)" }}
      >
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-extrabold text-[#B18D4C] hover:underline"
        >
          Sign in
        </Link>
      </p>

      <Link
        to="/"
        className="mt-6 block text-center text-xs font-semibold transition hover:text-[#B18D4C]"
        style={{ color: "var(--muted)" }}
      >
        ← Back to Evently homepage
      </Link>
    </div>
  );
}

export default RegisterPage;
