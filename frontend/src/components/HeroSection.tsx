import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  MapPin,
  Sparkles,
  CalendarDays,
} from "lucide-react";

const SLIDE_DURATION = 3000;

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=90",
    label: "DISCOVER SOMETHING EXTRAORDINARY",
    title: "Life is better",
    highlight: "when we're together.",
    description:
      "From inspiring conferences to unforgettable celebrations, find experiences that bring people together.",
    tag: "Connect. Experience. Celebrate.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=90",
    label: "MAKE EVERY MOMENT COUNT",
    title: "Your next great",
    highlight: "memory starts here.",
    description:
      "Discover beautiful gatherings, exciting experiences and events you'll be glad you attended.",
    tag: "Your next experience awaits.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1600&q=90",
    label: "FIND YOUR PEOPLE",
    title: "There's a place",
    highlight: "for you here.",
    description:
      "Explore what's happening around you and find the perfect event for your interests.",
    tag: "Find your kind of experience.",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

const HeroSection = () => {
  const navigate = useNavigate();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [location, setLocation] = useState("");

  const touchStartX = useRef<number | null>(null);

  // Autoplay: restarts on every slide change, pauses while hovering the slider
  useEffect(() => {
    if (isPaused) return;

    const timeout = window.setTimeout(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, SLIDE_DURATION);

    return () => window.clearTimeout(timeout);
  }, [activeSlide, isPaused]);

  const currentSlide = slides[activeSlide];

  const previousSlide = () => {
    setActiveSlide((current) => (current - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  // Swipe support for small screens
  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;

    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) < 50) return;

    if (delta < 0) nextSlide();
    else previousSlide();
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    }

    if (location.trim()) {
      params.set("location", location.trim());
    }

    navigate(`/events?${params.toString()}`);
  };

  return (
    <section
      className="relative flex h-[100svh] min-h-[600px] items-end overflow-hidden bg-[#0B0A08] pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-24 lg:min-h-[700px] lg:items-center lg:pb-10"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Local keyframes */}
      <style>{`
        @keyframes heroRise {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes heroProgress {
          from { transform: scaleX(0); }
          to   { transform: scaleX(1); }
        }
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        .hero-rise   { animation: heroRise .55s cubic-bezier(.2,.7,.2,1) both; }
        .hero-rise-2 { animation: heroRise .55s .08s cubic-bezier(.2,.7,.2,1) both; }
        .hero-rise-3 { animation: heroRise .55s .16s cubic-bezier(.2,.7,.2,1) both; }
        .hero-progress {
          transform-origin: left;
          animation: heroProgress ${SLIDE_DURATION}ms linear forwards;
        }
        .hero-float { animation: heroFloat 5s ease-in-out infinite; }
      `}</style>

      {/* ───────── Desktop background (theme surface) ───────── */}
      <div
        className="absolute inset-0 hidden lg:block"
        style={{ background: "var(--surface-secondary)" }}
      />

      {/* ───────── Mobile / tablet photo background ───────── */}
      <div className="absolute inset-0 lg:hidden">
        {slides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt=""
            aria-hidden="true"
            fetchPriority={index === 0 ? "high" : "auto"}
            loading={index === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out ${
              activeSlide === index ? "scale-100 opacity-100" : "scale-110 opacity-0"
            }`}
            style={{
              transitionDuration:
                activeSlide === index ? "600ms, 3400ms" : "600ms, 600ms",
            }}
          />
        ))}

        {/* Readability + depth overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent" />
        <div className="absolute -left-24 bottom-1/3 h-72 w-72 rounded-full bg-[#C6A15B]/20 blur-[100px]" />
      </div>

      {/* ───────── Desktop decorative background ───────── */}
      <div className="pointer-events-none absolute -left-40 top-10 hidden h-96 w-96 rounded-full bg-[#C6A15B]/10 blur-[110px] lg:block" />
      <div className="pointer-events-none absolute -right-40 bottom-0 hidden h-96 w-96 rounded-full bg-[#C6A15B]/10 blur-[110px] lg:block" />
      <div
        className="pointer-events-none absolute inset-0 hidden opacity-[0.35] dark:opacity-[0.15] lg:block"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(198,161,91,0.35) 1px, transparent 0)",
          backgroundSize: "30px 30px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="container-width relative w-full">
        <div className="grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          {/* ───────── Text content ───────── */}
          <div className="relative z-10 max-w-2xl">
            <div
              key={`label-${activeSlide}`}
              className="hero-rise mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5CE9D]/40 bg-black/20 px-4 py-2 backdrop-blur-md lg:mb-6 lg:border-[#C6A15B]/30 lg:bg-[#C6A15B]/10 lg:backdrop-blur-sm"
            >
              <Sparkles size={15} className="text-[#E5CE9D] lg:text-[#B18D4C]" />
              <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#E5CE9D] sm:text-xs lg:text-[#9B793D] lg:dark:text-[#E5CE9D]">
                {currentSlide.label}
              </span>
            </div>

            <div key={`copy-${activeSlide}`}>
              <h1 className="hero-rise-2 text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.055em] text-white sm:text-6xl lg:text-[64px] lg:text-[#171612] lg:dark:text-[#F8F6F1] xl:text-[78px]">
                {currentSlide.title}
                <span className="mt-1 block bg-gradient-to-r from-[#E5CE9D] via-[#D8B978] to-[#C6A15B] bg-clip-text text-transparent lg:from-[#B18D4C] lg:via-[#C6A15B] lg:to-[#D8B978]">
                  {currentSlide.highlight}
                </span>
              </h1>

              <p className="hero-rise-3 mt-4 line-clamp-2 max-w-lg text-sm leading-7 text-white/75 sm:line-clamp-none sm:text-base sm:leading-8 lg:mt-6 lg:text-[var(--muted)]">
                {currentSlide.description}
              </p>
            </div>

            {/* Main actions (hidden on phones, the search bar is the main action there) */}
            <div className="mt-8 hidden flex-wrap items-center gap-4 sm:flex">
              <button
                type="button"
                onClick={() => navigate("/events")}
                className="group inline-flex items-center gap-3 rounded-full bg-[#C6A15B] px-7 py-4 text-sm font-extrabold text-[#17140E] shadow-lg shadow-[#C6A15B]/25 transition-all duration-300 hover:-translate-y-1 hover:bg-[#D8B978] hover:shadow-xl hover:shadow-[#C6A15B]/30"
              >
                Explore events
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("featured-events")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/5 px-6 py-4 text-sm font-bold text-white backdrop-blur-md transition-all hover:border-[#C6A15B] hover:text-[#E5CE9D] lg:border-[var(--border)] lg:bg-transparent lg:text-inherit lg:backdrop-blur-none lg:hover:text-[#B18D4C]"
              >
                Discover more
              </button>
            </div>

            {/* Event search */}
            <form
              onSubmit={handleSearch}
              className="mt-6 rounded-2xl border border-white/25 bg-white/10 p-2 shadow-2xl shadow-black/30 backdrop-blur-xl transition-shadow focus-within:shadow-[#C6A15B]/20 sm:mt-8 sm:rounded-full lg:mt-10 lg:border-[var(--border)] lg:bg-[var(--surface)] lg:shadow-xl lg:shadow-black/[0.05] lg:backdrop-blur-none lg:focus-within:shadow-2xl lg:focus-within:shadow-[#C6A15B]/10"
            >
              <div className="grid gap-1 sm:grid-cols-[1fr_auto_1fr_auto] sm:items-center sm:gap-2">
                <label className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 sm:px-5 sm:py-3">
                  <Search
                    size={18}
                    className="shrink-0 text-[#E5CE9D] lg:text-[#B18D4C]"
                  />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="What are you looking for?"
                    aria-label="Search events"
                    className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/60 lg:text-inherit lg:placeholder:text-muted"
                  />
                </label>

                <div className="mx-3 h-px bg-white/15 sm:hidden" />
                <div className="hidden h-9 w-px bg-white/20 sm:block lg:bg-[var(--border)]" />

                <label className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3">
                  <MapPin
                    size={18}
                    className="shrink-0 text-[#E5CE9D] lg:text-[#B18D4C]"
                  />
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Where?"
                    aria-label="Event location"
                    className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/60 lg:text-inherit lg:placeholder:text-muted"
                  />
                </label>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#C6A15B] px-7 py-3.5 text-sm font-extrabold text-[#17140E] transition-colors hover:bg-[#D8B978] sm:py-4"
                >
                  Search
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Mobile controls: progress + counter */}
            <div className="mt-5 flex items-center gap-4 lg:hidden">
              <div className="flex items-baseline gap-1 font-extrabold tabular-nums text-white">
                <span className="text-sm">{pad(activeSlide + 1)}</span>
                <span className="text-[10px] text-white/55">
                  / {pad(slides.length)}
                </span>
              </div>

              <div className="flex flex-1 items-center gap-2">
                {slides.map((slide, index) => (
                  <button
                    key={slide.image}
                    type="button"
                    onClick={() => setActiveSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={activeSlide === index ? "true" : undefined}
                    className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/25"
                  >
                    {index < activeSlide && (
                      <span className="absolute inset-0 rounded-full bg-[#C6A15B]" />
                    )}
                    {activeSlide === index && (
                      <span
                        key={`m-progress-${activeSlide}`}
                        className="hero-progress absolute inset-0 rounded-full bg-[#C6A15B]"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 hidden items-center gap-2 text-xs font-medium text-muted lg:flex">
              <CalendarDays size={15} className="text-[#B18D4C]" />
              {currentSlide.tag}
            </div>
          </div>

          {/* ───────── Image slider (desktop only) ───────── */}
          <div
            className="relative mx-auto hidden w-full max-w-[640px] lg:ml-auto lg:block"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Decorative offset frame + ring */}
            <div className="absolute inset-0 translate-x-6 translate-y-6 rounded-[44px] border border-[#C6A15B]/40" />
            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-[#C6A15B]/30" />
            <div className="absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-[#C6A15B]/20 blur-2xl" />

            {/* Main frame */}
            <div className="relative overflow-hidden rounded-[40px] border-[10px] border-white shadow-2xl shadow-black/15 dark:border-[#292720]">
              <div className="relative h-[min(66svh,600px)] overflow-hidden">
                {slides.map((slide, index) => (
                  <img
                    key={slide.image}
                    src={slide.image}
                    alt="Event experience"
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out ${
                      activeSlide === index
                        ? "scale-100 opacity-100"
                        : "scale-110 opacity-0"
                    }`}
                    style={{
                      transitionDuration:
                        activeSlide === index ? "600ms, 3400ms" : "600ms, 600ms",
                    }}
                  />
                ))}

                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />

                {/* Counter badge */}
                <div className="absolute left-7 top-7 flex items-baseline gap-1 rounded-full border border-white/30 bg-black/25 px-3.5 py-1.5 font-extrabold tabular-nums text-white backdrop-blur-md">
                  <span className="text-sm">{pad(activeSlide + 1)}</span>
                  <span className="text-[10px] text-white/60">
                    / {pad(slides.length)}
                  </span>
                </div>

                {/* Bottom content */}
                <div className="absolute inset-x-8 bottom-7 text-white">
                  <div className="flex items-end justify-between gap-4">
                    <div key={`tag-${activeSlide}`} className="hero-rise">
                      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                        Experience something new
                      </span>
                      <p className="text-2xl font-extrabold leading-tight">
                        {currentSlide.tag}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={previousSlide}
                        aria-label="Previous slide"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/20 backdrop-blur-md transition-all hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#17140E]"
                      >
                        <ChevronLeft size={19} />
                      </button>

                      <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next slide"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/20 backdrop-blur-md transition-all hover:border-[#C6A15B] hover:bg-[#C6A15B] hover:text-[#17140E]"
                      >
                        <ChevronRight size={19} />
                      </button>
                    </div>
                  </div>

                  {/* Segmented progress indicators */}
                  <div className="mt-5 flex items-center gap-2">
                    {slides.map((slide, index) => (
                      <button
                        key={slide.image}
                        type="button"
                        onClick={() => setActiveSlide(index)}
                        aria-label={`Go to slide ${index + 1}`}
                        aria-current={activeSlide === index ? "true" : undefined}
                        className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/30 transition-colors hover:bg-white/50"
                      >
                        {index < activeSlide && (
                          <span className="absolute inset-0 rounded-full bg-[#C6A15B]" />
                        )}
                        {activeSlide === index && (
                          <span
                            key={`progress-${activeSlide}`}
                            className="hero-progress absolute inset-0 rounded-full bg-[#C6A15B]"
                            style={{
                              animationPlayState: isPaused ? "paused" : "running",
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Floating caption card */}
            <div
              className="hero-float absolute bottom-16 -left-12 flex items-center gap-3 rounded-2xl border p-4 shadow-xl shadow-black/10 backdrop-blur-xl"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A15B]/15 text-[#B18D4C]">
                <Sparkles size={21} />
              </div>
              <div>
                <p className="text-sm font-extrabold">Make it memorable</p>
                <p className="mt-1 text-[11px] text-muted">
                  Your experience starts here
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
