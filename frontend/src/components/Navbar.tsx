
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ArrowUpRight, LogOut, LayoutDashboard } from "lucide-react";
import ConfirmDialog from "./ui/ConfirmDialog";
import ThemeToggle from "./ui/ThemeToggle";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const openLogoutDialog = () => {
    closeMobileMenu();
    setLogoutDialogOpen(true);
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Explore Events", href: "/events" },
    { label: "Categories", href: "/categories" },
    { label: "Contact Us", href: "/contact" },
  ];

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
      navigate("/login", { replace: true });
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center gap-1 py-2 text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? "text-[#C6A15B]"
        : "text-current hover:text-[#C6A15B]"
    }`;

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-3 pt-4 sm:px-6 sm:pt-5">
      <nav
        className="glass container-width relative flex items-center justify-between rounded-2xl px-4 py-3 shadow-lg shadow-black/5 sm:rounded-full sm:px-6"
        aria-label="Main navigation"
      >
        <ConfirmDialog
          isOpen={logoutDialogOpen}
          title="Sign out of Evently?"
          description="Are you sure you want to sign out? You will need to log in again to access your account."
          confirmLabel="Sign out"
          cancelLabel="Stay signed in"
          tone="danger"
          isLoading={isLoggingOut}
          onConfirm={handleLogout}
          onClose={() => {
            if (!isLoggingOut) setLogoutDialogOpen(false);
          }}
        />

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2"
          aria-label="Evently home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6A15B] text-lg font-extrabold text-[#17140E]">
            E
          </span>

          <span className="text-xl font-extrabold tracking-tight">
            event<span className="brand-text">ly.</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.href}
              end={link.href === "/"}
              className={navLinkClass}
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-[#C6A15B]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 sm:flex">
          <ThemeToggle className="h-10 w-10 border-transparent bg-transparent hover:bg-[var(--surface-secondary)]" />

          {!isLoading && (
            user ? (
              <>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors hover:bg-[var(--surface-secondary)] hover:text-[#C6A15B]"
                >
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={openLogoutDialog}
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:border-[#C6A15B] hover:text-[#C6A15B]"
                  style={{ borderColor: "var(--border)" }}
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-bold transition-colors hover:text-[#C6A15B]"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C6A15B] px-5 py-3 text-sm font-extrabold text-[#17140E] transition-all hover:-translate-y-0.5 hover:bg-[#D8B978] hover:shadow-lg hover:shadow-[#C6A15B]/20"
                >
                  Get started
                  <ArrowUpRight size={16} />
                </Link>
              </>
            )
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeToggle className="h-9 w-9 border-transparent bg-transparent" />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-secondary)]"
            style={{ color: "var(--foreground)" }}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="absolute left-0 right-0 top-[calc(100%+10px)] overflow-hidden rounded-2xl border p-4 shadow-2xl shadow-black/10 sm:hidden"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <div className="flex flex-col">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.href}
                  end={link.href === "/"}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-sm font-semibold transition-colors duration-200 ${
                      isActive
                        ? "text-[#C6A15B]"
                        : "text-current hover:text-[#C6A15B]"
                    } hover:bg-[var(--surface-secondary)]`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            {!isLoading && (
              <>
                <div
                  className="my-3 border-t"
                  style={{ borderColor: "var(--border)" }}
                />

                {user ? (
                  <div className="flex flex-col gap-2">
                    <Link
                      to="/dashboard"
                      onClick={closeMobileMenu}
                      className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors hover:bg-[var(--surface-secondary)] hover:text-[#C6A15B]"
                    >
                      <LayoutDashboard size={17} />
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={openLogoutDialog}
                      className="flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-bold transition-colors hover:bg-[var(--surface-secondary)] hover:text-[#C6A15B]"
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/login"
                      onClick={closeMobileMenu}
                      className="flex items-center justify-center rounded-full border px-4 py-3 text-sm font-bold"
                      style={{ borderColor: "var(--border)" }}
                    >
                      Log in
                    </Link>

                    <Link
                      to="/register"
                      onClick={closeMobileMenu}
                      className="flex items-center justify-center gap-1 rounded-full bg-[#C6A15B] px-4 py-3 text-sm font-extrabold text-[#17140E]"
                    >
                      Sign up
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
