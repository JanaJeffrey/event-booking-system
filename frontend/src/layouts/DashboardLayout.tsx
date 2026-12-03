
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronDown,
  ClipboardCheck,
  Tags,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ui/ThemeToggle";
import ConfirmDialog from "../components/ui/ConfirmDialog";

const getNavigation = (role?: string) => {
  const common = [
    {
      label: "Overview",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
  ];

  if (role === "ADMIN") {
    return [
      ...common,
      {
        label: "Events",
        path: "/dashboard/events",
        icon: CalendarDays,
      },
      {
        label: "Categories",
        path: "/dashboard/categories",
        icon: Tags,
      },
      {
        label: "Bookings",
        path: "/dashboard/bookings",
        icon: Ticket,
      },
      {
        label: "Organizer Applications",
        path: "/dashboard/organizer-applications",
        icon: ClipboardCheck,
      },
      {
        label: "Settings",
        path: "/dashboard/settings",
        icon: Settings,
      },
    ];
  }

  if (role === "ORGANIZER") {
    return [
      ...common,
      {
        label: "Events",
        path: "/dashboard/events",
        icon: CalendarDays,
      },
      {
        label: "Bookings",
        path: "/dashboard/bookings",
        icon: Ticket,
      },
      {
        label: "Attendees",
        path: "/dashboard/attendees",
        icon: Users,
      },
      {
        label: "Settings",
        path: "/dashboard/settings",
        icon: Settings,
      },
    ];
  }

  return [
    ...common,
    {
      label: "Bookings",
      path: "/dashboard/bookings",
      icon: Ticket,
    },
    {
      label: "Settings",
      path: "/dashboard/settings",
      icon: Settings,
    },
  ];
};

function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navigation = getNavigation(user?.role);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } catch {
      // Continue to the login page if the logout request fails.
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
      navigate("/login", { replace: true });
    }
  };

  const initials = user?.fullName
    ?.split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <ConfirmDialog
        isOpen={logoutDialogOpen}
        title="Sign out of Evently?"
        description="Are you sure you want to sign out? You will need to log in again to access your workspace."
        confirmLabel="Sign out"
        cancelLabel="Stay logged in"
        tone="danger"
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
        onClose={() => {
          if (!isLoggingOut) setLogoutDialogOpen(false);
        }}
      />

      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-transform duration-300 lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-[var(--border)] px-6">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-lg font-bold text-[var(--primary-foreground)]">
              E
            </span>
            <span className="text-xl font-bold tracking-tight">
              evently<span className="text-[var(--primary)]">.</span>
            </span>
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-2 hover:bg-[var(--surface-secondary)] lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-[var(--gold-soft)] text-[var(--foreground)]"
                        : "text-[var(--muted)] hover:bg-[var(--surface-secondary)] hover:text-[var(--foreground)]"
                    }`
                  }
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-[var(--border)] p-4">
          <button
            type="button"
            onClick={() => setLogoutDialogOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 hover:bg-[var(--surface-secondary)] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-sm font-semibold">Workspace</p>
              <p className="text-xs text-[var(--muted)]">
                Manage your Evently experience
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <div className="hidden h-9 w-px bg-[var(--border)] sm:block" />

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--gold-soft)] text-xs font-bold text-[var(--foreground)]">
                {initials || "U"}
              </div>

              <div className="hidden sm:block">
                <p className="max-w-[150px] truncate text-sm font-semibold">
                  {user?.fullName || "Evently User"}
                </p>
                <p className="text-xs capitalize text-[var(--muted)]">
                  {user?.role?.toLowerCase() || "User"}
                </p>
              </div>

              <ChevronDown
                size={15}
                className="hidden text-[var(--muted)] sm:block"
              />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
