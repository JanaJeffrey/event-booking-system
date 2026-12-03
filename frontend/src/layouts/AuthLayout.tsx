
import { Link, Outlet } from "react-router-dom";
import { ArrowUpRight, Sparkles } from "lucide-react";
import ThemeToggle from "../components/ui/ThemeToggle";

function AuthLayout() {
  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left visual panel */}
        <section className="relative hidden min-h-screen overflow-hidden p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
          <img
            src="https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1800&q=85"
            alt="Live event with a festival audience"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#17140E]/55 via-[#17140E]/15 to-[#17140E]/80" />

          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A15B] text-xl font-extrabold text-[#191814]">
                E
              </span>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                evently<span className="text-[#E8D5AD]">.</span>
              </span>
            </Link>

            <ThemeToggle />
          </div>

          <div className="relative z-10 max-w-xl pb-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
              <Sparkles size={14} className="text-[#E8D5AD]" />
              DISCOVER SOMETHING EXTRAORDINARY
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.12] tracking-tight text-white xl:text-6xl">
              Life happens
              <span className="block text-[#E8D5AD]">
                beyond the ordinary.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-white/80">
              From unforgettable concerts to inspiring gatherings,
              discover experiences that bring people together.
            </p>

            <div className="mt-10 flex items-center gap-4">
              <div className="flex -space-x-3">
                {["A", "J", "M", "K"].map((initial, index) => (
                  <div
                    key={initial}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/80 bg-[#E8D5AD] text-sm font-bold text-[#191814]"
                    style={{ zIndex: 4 - index }}
                  >
                    {initial}
                  </div>
                ))}
              </div>

              <div>
                <p className="text-sm font-bold text-white">
                  Experiences worth sharing
                </p>
                <p className="text-xs text-white/70">
                  Your next story starts here.
                </p>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/25 pt-6 text-xs text-white/70">
            <span>© {new Date().getFullYear()} Evently</span>
            <Link
              to="/events"
              className="flex items-center gap-2 transition hover:text-[#E8D5AD]"
            >
              Explore events <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>

        {/* Right authentication panel */}
        <section className="flex min-h-screen flex-col">
          <div className="flex items-center justify-between px-5 pt-6 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C6A15B] font-extrabold text-[#191814]">
                E
              </span>
              <span className="text-xl font-extrabold">
                evently<span className="text-[#C6A15B]">.</span>
              </span>
            </Link>
            <ThemeToggle />
          </div>

          <div className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-20">
            <div className="w-full max-w-[460px]">
              <Outlet />
            </div>
          </div>

          <div
            className="px-6 pb-6 text-center text-xs"
            style={{ color: "var(--muted)" }}
          >
            By continuing, you agree to Evently's terms and privacy policy.
          </div>
        </section>
      </div>
    </main>
  );
}

export default AuthLayout;
