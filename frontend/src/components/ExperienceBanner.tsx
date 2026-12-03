import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarDays, Sparkles, Users } from "lucide-react";

const categories = ["Conferences", "Concerts", "Weddings", "Festivals", "Meetups"];

const ExperienceBanner = () => {
  const navigate = useNavigate();

  return (
    <section className="container-width py-16 sm:py-24">
      <style>{`
        @keyframes bannerFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        .banner-float { animation: bannerFloat 5s ease-in-out infinite; }
        .banner-float-delay { animation: bannerFloat 6s .8s ease-in-out infinite; }
      `}</style>

      <div
        className="relative isolate overflow-hidden rounded-[32px] border px-6 py-12 shadow-xl shadow-black/[0.04] sm:rounded-[44px] sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        style={{
          background: "var(--surface-secondary)",
          borderColor: "var(--border)",
        }}
      >
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-[#C6A15B]/15 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 -z-10 h-96 w-96 rounded-full bg-[#C6A15B]/15 blur-[110px]" />
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(198,161,91,0.35) 1px, transparent 0)",
            backgroundSize: "30px 30px",
            maskImage:
              "radial-gradient(ellipse at center, black 25%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 25%, transparent 75%)",
          }}
        />

        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          {/* ───────── Text ───────── */}
          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/30 bg-[#C6A15B]/10 px-4 py-2">
              <Sparkles size={15} className="text-[#B18D4C]" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#9B793D] dark:text-[#E5CE9D] sm:text-xs">
                Your next chapter starts here
              </span>
            </div>

            <h2 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.05em] text-[#171612] dark:text-[#F8F6F1] sm:text-5xl lg:text-[56px]">
              Don't just hear about the moments.
              <span className="mt-1 block bg-gradient-to-r from-[#B18D4C] via-[#C6A15B] to-[#D8B978] bg-clip-text text-transparent">
                Be part of them.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-muted sm:text-base sm:leading-8">
              Discover events that bring people together. Find your next
              experience and make memories worth keeping.
            </p>

            {/* Category chips */}
            <div className="mt-7 flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    navigate(`/events?search=${encodeURIComponent(category)}`)
                  }
                  className="rounded-full border px-4 py-2 text-xs font-bold transition-all hover:-translate-y-0.5 hover:border-[#C6A15B] hover:bg-[#C6A15B]/10 hover:text-[#B18D4C]"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate("/events")}
                className="group inline-flex items-center gap-3 rounded-full bg-[#C6A15B] px-7 py-4 text-sm font-extrabold text-[#17140E] shadow-lg shadow-[#C6A15B]/25 transition-all duration-300 hover:-translate-y-1 hover:bg-[#D8B978] hover:shadow-xl hover:shadow-[#C6A15B]/30"
              >
                Find your next event
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                onClick={() => navigate("/events")}
                className="group inline-flex items-center gap-2 rounded-full px-3 py-4 text-sm font-bold transition-colors hover:text-[#B18D4C]"
              >
                Browse all events
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </div>

          {/* ───────── Image collage ───────── */}
          <div className="relative mx-auto w-full max-w-[520px] pb-10 lg:ml-auto lg:pb-0">
            {/* Offset gold frame + ring */}
            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-[32px] border border-[#C6A15B]/40 sm:translate-x-6 sm:translate-y-6 sm:rounded-[40px]" />
            <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-[#C6A15B]/30 sm:-right-8 sm:-top-8 sm:h-36 sm:w-36" />

            {/* Main image */}
            <div className="relative overflow-hidden rounded-[28px] border-[7px] border-white shadow-2xl shadow-black/15 dark:border-[#292720] sm:rounded-[36px] sm:border-[10px]">
              <div className="relative aspect-[4/4.6] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=90"
                  alt="People enjoying a live event"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>
            </div>

            {/* Small overlapping image */}
            <div className="banner-float-delay absolute -bottom-2 -left-6 hidden w-40 overflow-hidden rounded-[22px] border-[6px] border-white shadow-2xl shadow-black/20 dark:border-[#292720] sm:block sm:-left-12 sm:w-48">
              <div className="aspect-[4/3]">
                <img
                  src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=85"
                  alt="Friends celebrating together"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {/* Floating info card */}
            <div
              className="banner-float absolute -right-2 bottom-2 flex items-center gap-3 rounded-2xl border p-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:-right-8 sm:bottom-20"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A15B]/15 text-[#B18D4C]">
                <Users size={21} />
              </div>
              <div>
                <p className="text-sm font-extrabold">Meet your people</p>
                <p className="mt-1 text-[11px] text-muted">
                  Events worth showing up for
                </p>
              </div>
            </div>

            {/* Floating date chip */}
            <div className="banner-float-delay absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/30 px-4 py-2 text-xs font-bold text-white backdrop-blur-md sm:left-8 sm:top-8">
              <CalendarDays size={14} className="text-[#E5CE9D]" />
              Happening near you
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceBanner;