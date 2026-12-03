
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  LockKeyhole,
  Save,
  Eye,
  EyeOff,
  AlertTriangle,
  LogOut,
  LoaderCircle,
  CheckCircle2,
  KeyRound,
  Pencil,
  X,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../lib/api";

const roleLabels: Record<string, string> = {
  ADMIN: "Administrator",
  ORGANIZER: "Event Organizer",
  ORGANIZER_APPLICANT: "Organizer Applicant",
  ATTENDEE: "Attendee",
};

const getErrorMessage = (error: unknown): string => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response;

    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }
  }

  return "Something went wrong. Please try again.";
};

function SettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [profilePassword, setProfilePassword] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [showDeactivateConfirmation, setShowDeactivateConfirmation] =
    useState(false);
  const [deactivationPassword, setDeactivationPassword] = useState("");
  const [isDeactivating, setIsDeactivating] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  if (!user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-[var(--primary)]" />
      </div>
    );
  }

  const isAdmin = user.role === "ADMIN";

  const initials = user.fullName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  const handleProfileUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    clearMessages();

    if (fullName.trim() === user.fullName) {
      setErrorMessage("There are no changes to save.");
      return;
    }

    try {
      setIsSavingProfile(true);

      await api.patch("/auth/profile", {
        fullName: fullName.trim(),
        currentPassword: profilePassword,
      });

      await refreshUser();

      setProfilePassword("");
      setIsEditingProfile(false);
      setSuccessMessage("Your profile has been updated successfully.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    clearMessages();

    if (newPassword !== confirmPassword) {
      setErrorMessage("Your new passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage("Your new password must contain at least 8 characters.");
      return;
    }

    try {
      setIsChangingPassword(true);

      const response = await api.patch("/auth/password", {
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccessMessage(
        response.data.message || "Your password has been changed successfully."
      );
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeactivateAccount = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    clearMessages();

    try {
      setIsDeactivating(true);

      await api.post("/auth/deactivate", {
        password: deactivationPassword,
      });

      await logout();

      navigate("/", { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setIsDeactivating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      {/* Page heading */}
      <section>
        <p className="text-sm text-[var(--muted)]">
          Manage your account
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Manage your personal information, password and account security.
        </p>
      </section>

      {/* Feedback */}
      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400"
        >
          <AlertTriangle size={19} className="mt-0.5 shrink-0" />
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage("")}
            className="ml-auto"
            aria-label="Dismiss error message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Personal information */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <UserRound size={19} className="text-[var(--primary)]" />
              <h2 className="font-semibold">Personal information</h2>
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Update the information associated with your account.
            </p>
          </div>

          {!isEditingProfile && (
            <button
              type="button"
              onClick={() => {
                clearMessages();
                setFullName(user.fullName);
                setIsEditingProfile(true);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              <Pencil size={15} />
              Edit profile
            </button>
          )}
        </div>

        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--gold-soft)] text-xl font-bold">
            {initials || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold">{user.fullName}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {roleLabels[user.role] ?? user.role}
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-600">
            <ShieldCheck size={14} />
            {user.status}
          </span>
        </div>

        {isEditingProfile ? (
          <form
            onSubmit={handleProfileUpdate}
            className="space-y-5 border-t border-[var(--border)] p-5 sm:p-6"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-full-name"
                  className="mb-2 block text-sm font-semibold"
                >
                  Full name
                </label>

                <input
                  id="settings-full-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none transition focus:border-[var(--primary)]"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email address
                </label>

                <input
                  id="settings-email"
                  type="email"
                  value={user.email}
                  readOnly
                  aria-describedby="settings-email-help"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 text-sm text-[var(--muted)] outline-none"
                />
                <p
                  id="settings-email-help"
                  className="mt-2 text-xs text-[var(--muted)]"
                >
                  Email addresses cannot be changed from account settings.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-current-password"
                className="mb-2 block text-sm font-semibold"
              >
                Confirm with your current password
              </label>

              <div className="relative">
                <input
                  id="profile-current-password"
                  type={showProfilePassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={profilePassword}
                  onChange={(event) =>
                    setProfilePassword(event.target.value)
                  }
                  placeholder="Enter your current password"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 pr-12 text-sm outline-none transition focus:border-[var(--primary)]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowProfilePassword((visible) => !visible)
                  }
                  aria-label={
                    showProfilePassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                >
                  {showProfilePassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsEditingProfile(false);
                  setFullName(user.fullName);
                  setProfilePassword("");
                }}
                disabled={isSavingProfile}
                className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-sm font-bold text-[#17140E] transition hover:bg-[#D8B978] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingProfile ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {isSavingProfile ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className="grid gap-6 border-t border-[var(--border)] p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Full name
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                <UserRound size={16} className="text-[var(--muted)]" />
                {user.fullName}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Email address
              </p>
              <p className="mt-2 flex items-center gap-2 break-all text-sm font-medium">
                <Mail size={16} className="shrink-0 text-[var(--muted)]" />
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Account role
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                <ShieldCheck size={16} className="text-[var(--muted)]" />
                {roleLabels[user.role] ?? user.role}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Account created
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                <CalendarDays size={16} className="text-[var(--muted)]" />
                {user.createdAt
                  ? new Intl.DateTimeFormat("en-NG", {
                      dateStyle: "medium",
                    }).format(new Date(user.createdAt))
                  : "Not available"}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Password management */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border)] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <LockKeyhole size={19} className="text-[var(--primary)]" />
            <h2 className="font-semibold">Password and security</h2>
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Keep your account secure by using a strong, unique password.
          </p>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-5 p-5 sm:p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="current-password"
                className="mb-2 block text-sm font-semibold"
              >
                Current password
              </label>

              <div className="relative">
                <input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  placeholder="Enter your current password"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 pr-12 text-sm outline-none transition focus:border-[var(--primary)]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword((visible) => !visible)
                  }
                  aria-label={
                    showCurrentPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                >
                  {showCurrentPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm font-semibold"
              >
                New password
              </label>

              <div className="relative">
                <input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  maxLength={72}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 pr-12 text-sm outline-none transition focus:border-[var(--primary)]"
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword((visible) => !visible)}
                  aria-label={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                >
                  {showNewPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm font-semibold"
              >
                Confirm new password
              </label>

              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter new password"
                className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none transition focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--muted)]">
              Use at least 8 characters.
            </p>

            <button
              type="submit"
              disabled={isChangingPassword}
              className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-2.5 text-sm font-bold text-[#17140E] transition hover:bg-[#D8B978] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isChangingPassword ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <KeyRound size={16} />
              )}
              {isChangingPassword ? "Updating..." : "Change password"}
            </button>
          </div>
        </form>
      </section>

      {/* Account management - Admins are intentionally excluded */}
      {!isAdmin && (
        <section className="overflow-hidden rounded-2xl border border-red-500/20 bg-[var(--surface)]">
          <div className="border-b border-red-500/15 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle size={19} />
              <h2 className="font-semibold">Account management</h2>
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Manage your Evently account access.
            </p>
          </div>

          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="max-w-xl">
              <h3 className="font-semibold">Deactivate account</h3>
              <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                Deactivating your account will sign you out and prevent
                further access. Your existing bookings and event records
                will be retained.
              </p>
            </div>

            {!showDeactivateConfirmation && (
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setShowDeactivateConfirmation(true);
                }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-red-500/30 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
              >
                <LogOut size={16} />
                Deactivate account
              </button>
            )}
          </div>

          {showDeactivateConfirmation && (
            <form
              onSubmit={handleDeactivateAccount}
              className="space-y-4 border-t border-red-500/15 bg-red-500/5 p-5 sm:p-6"
            >
              <div>
                <h3 className="font-semibold text-red-600 dark:text-red-400">
                  Are you sure you want to deactivate your account?
                </h3>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                  You will be signed out immediately. You won't be able to
                  access your account until it is reactivated.
                </p>
              </div>

              <div className="max-w-md">
                <label
                  htmlFor="deactivation-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Confirm your password
                </label>

                <input
                  id="deactivation-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={deactivationPassword}
                  onChange={(event) =>
                    setDeactivationPassword(event.target.value)
                  }
                  placeholder="Enter your current password"
                  className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm outline-none transition focus:border-red-500"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={isDeactivating}
                  onClick={() => {
                    setShowDeactivateConfirmation(false);
                    setDeactivationPassword("");
                  }}
                  className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold transition hover:bg-[var(--surface-secondary)] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isDeactivating}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeactivating ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}
                  {isDeactivating
                    ? "Deactivating..."
                    : "Confirm deactivation"}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* Account status */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-secondary)] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck size={19} className="text-[var(--primary)]" />
          <h2 className="font-semibold">Account status</h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              Current status
            </p>
            <p className="mt-2 text-sm font-semibold">{user.status}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              Account type
            </p>
            <p className="mt-2 text-sm font-semibold">
              {roleLabels[user.role] ?? user.role}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
