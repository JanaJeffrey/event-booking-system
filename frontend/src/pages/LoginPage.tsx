
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Ticket,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";

type LoginRole = "ATTENDEE" | "ORGANIZER" | "ADMIN";

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: string;
      fullName: string;
      email: string;
      role: LoginRole;
      status: string;
    };
  };
}

const roleOptions = [
  {
    value: "ATTENDEE" as const,
    label: "Attendee",
    description: "Discover and book events",
    icon: Ticket,
  },
  {
    value: "ORGANIZER" as const,
    label: "Organizer",
    description: "Manage your events",
    icon: CalendarDays,
  },
  {
    value: "ADMIN" as const,
    label: "Admin",
    description: "Manage the platform",
    icon: ShieldCheck,
  },
];

function LoginPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<LoginRole>("ATTENDEE");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setIsLoading(true);

      await api.post<AuthResponse>("/auth/login", {
        email: email.trim(),
        password,
        role: selectedRole,
      });

      await refreshUser();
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
          : "Unable to sign in. Please check your connection and try again.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <div
          className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            backgroundColor: "var(--gold-soft)",
            color: "var(--primary)",
          }}
        >
          <LockKeyhole size={22} />
        </div>

        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#B18D4C]">
          YOUR EVENTLY EXPERIENCE
        </p>

        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Welcome back.
        </h2>

        <p
          className="mt-3 text-sm leading-7"
          style={{ color: "var(--muted)" }}
        >
          Sign in to discover events, manage bookings and
          continue creating memorable experiences.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border px-4 py-3 text-sm leading-6"
          style={{
            backgroundColor: "var(--surface-secondary)",
            borderColor: "#C87965",
            color: "var(--foreground)",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-3 block text-sm font-semibold">
            Choose your account type
          </label>

          <div className="grid grid-cols-3 gap-2">
            {roleOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedRole === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setSelectedRole(option.value);
                    setError("");
                  }}
                  aria-pressed={isSelected}
                  className="flex min-w-0 flex-col items-center rounded-xl border px-2 py-4 text-center transition duration-200 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{
                    borderColor: isSelected
                      ? "var(--primary)"
                      : "var(--border)",
                    backgroundColor: isSelected
                      ? "var(--gold-soft)"
                      : "var(--surface)",
                    color: "var(--foreground)",
                  }}
                >
                  <Icon
                    size={21}
                    style={{
                      color: isSelected ? "var(--primary)" : "var(--muted)",
                    }}
                  />

                  <span className="mt-2 text-xs font-bold sm:text-sm">
                    {option.label}
                  </span>

                  <span
                    className="mt-1 hidden text-[10px] leading-4 sm:block"
                    style={{ color: "var(--muted)" }}
                  >
                    {option.description}
                  </span>

                  {isSelected && (
                    <span className="mt-2 text-[9px] font-bold uppercase tracking-wider text-[#A17C3E]">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedRole === "ADMIN" && (
            <p
              className="mt-3 text-xs leading-5"
              style={{ color: "var(--muted)" }}
            >
              Admin access is restricted to authorized platform administrators.
            </p>
          )}

          {selectedRole === "ORGANIZER" && (
            <p
              className="mt-3 text-xs leading-5"
              style={{ color: "var(--muted)" }}
            >
              Only approved organizers can access the organizer workspace.
            </p>
          )}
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
              className="h-14 w-full bg-transparent text-sm outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>
        </div>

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
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-14 w-full bg-transparent text-sm outline-none"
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

        <button
          type="submit"
          disabled={isLoading}
          className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#C6A15B] px-5 text-sm font-extrabold text-[#191814] transition hover:bg-[#D8B978] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Signing you in..." : "Sign in to Evently"}
          {!isLoading && <ArrowRight size={18} />}
        </button>
      </form>

      <div
        className="my-8 border-t"
        style={{ borderColor: "var(--border)" }}
      />

      <p
        className="text-center text-sm"
        style={{ color: "var(--muted)" }}
      >
        New to Evently?{" "}
        <Link
          to="/register"
          className="font-extrabold text-[#B18D4C] hover:underline"
        >
          Create an account
        </Link>
      </p>

      <Link
        to="/"
        className="mt-8 block text-center text-xs font-semibold transition hover:text-[#B18D4C]"
        style={{ color: "var(--muted)" }}
      >
        ← Back to Evently homepage
      </Link>
    </div>
  );
}

export default LoginPage;
