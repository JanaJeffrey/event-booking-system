
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getActiveCategories } from "../services/categoryService";
import type { CategoryItem } from "../types/category";

function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getActiveCategories();

      setCategories(response.data.categories);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
      setError("We couldn't load categories right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchCategories();
  }, []);

  return (
    <div
      className="min-h-screen pb-20 pt-32"
      style={{
        background: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="container-width">
        {/* Page introduction */}
        <section
          className="relative mb-14 flex min-h-[calc(100svh-8rem)] items-center overflow-hidden rounded-[28px] border p-8 sm:p-12 lg:p-16"
          style={{
            background: "var(--surface-secondary)",
            borderColor: "var(--border)",
          }}
        >
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#C6A15B]/15 blur-[90px]" />

          <div className="relative max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/30 bg-[#C6A15B]/10 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#A98442] dark:text-[#E5CE9D]">
              Explore by interest
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Find experiences
              <span className="block brand-text">
                that feel like you.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-muted sm:text-base">
              Every great experience starts with an interest.
              Explore our event categories and discover something
              worth looking forward to.
            </p>

            <Link
              to="/events"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#C6A15B] px-7 py-4 text-sm font-extrabold text-[#17140E] transition-all hover:-translate-y-1 hover:bg-[#D8B978]"
            >
              Explore all events
            </Link>
          </div>
        </section>

        {/* Category heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#B18D4C]">
              Find your next experience
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Explore by category
            </h2>

            <p className="mt-2 text-sm text-muted">
              Choose what interests you and see what's happening.
            </p>
          </div>

          <span className="text-sm font-semibold text-muted">
            {isLoading ? "Loading categories..." : `${categories.length} categories`}
          </span>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="aspect-[16/10]"
                  style={{ background: "var(--surface-secondary)" }}
                />
                <div className="space-y-3 p-6">
                  <div
                    className="h-5 w-2/3 rounded"
                    style={{ background: "var(--surface-secondary)" }}
                  />
                  <div
                    className="h-3 w-full rounded"
                    style={{ background: "var(--surface-secondary)" }}
                  />
                  <div
                    className="h-3 w-1/2 rounded"
                    style={{ background: "var(--surface-secondary)" }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div
            className="rounded-2xl border px-6 py-16 text-center"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <h3 className="mt-4 text-lg font-extrabold">
              Categories unavailable
            </h3>

            <p className="mt-2 text-sm text-muted">{error}</p>

            <button
              type="button"
              onClick={() => void fetchCategories()}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#17140E] transition hover:bg-[#D8B978]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Category cards */}
        {!isLoading && !error && categories.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/events?category=${encodeURIComponent(category._id)}`}
                className="group overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-secondary)]">
                  {category.imageUrl && (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">
                        Discover
                      </p>

                      <h3 className="mt-1 text-2xl font-extrabold">
                        {category.name}
                      </h3>
                    </div>

                    <span className="rounded-full bg-[#C6A15B] px-4 py-3 font-bold text-[#17140E] transition-transform group-hover:rotate-45">
                      ↗
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <p className="text-sm leading-6 text-muted">
                    {category.description}
                  </p>

                  <div
                    className="mt-5 flex items-center justify-between border-t pt-4"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#B18D4C]">
                      {category.eventCount} upcoming{" "}
                      {category.eventCount === 1 ? "event" : "events"}
                    </span>

                    <span className="text-sm font-bold text-[#B18D4C] transition-transform group-hover:translate-x-1">
                      Explore category →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && categories.length === 0 && (
          <div
            className="rounded-2xl border py-20 text-center"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            <h3 className="mt-4 text-lg font-extrabold">
              No categories available
            </h3>

            <p className="mt-2 text-sm text-muted">
              Please check back later for available event categories.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CategoriesPage;
