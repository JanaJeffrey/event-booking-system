
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Music2,
  BriefcaseBusiness,
  Palette,
  Utensils,
  Trophy,
  Heart,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import { getActiveCategories } from "../services/categoryService";
import type { CategoryItem } from "../types/category";

const categoryIcons: Record<
  string,
  React.ComponentType<{ size?: number; strokeWidth?: number }>
> = {
  "music-concerts": Music2,
  business: BriefcaseBusiness,
  "arts-culture": Palette,
  "food-drink": Utensils,
  sports: Trophy,
  lifestyle: Heart,
};

const CategorySection = () => {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const fetchCategories = async () => {
      try {
        const response = await getActiveCategories();

        if (isActive) {
          setCategories(response.data.categories);
        }
      } catch (err) {
        if (!isActive) return;

        console.error("Failed to fetch homepage categories:", err);
        setError("Unable to load categories right now.");
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section
      id="categories"
      className="py-20 sm:py-24"
      style={{ background: "var(--surface-secondary)" }}
    >
      <div className="container-width">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#B18D4C]">
            Find your experience
          </span>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Something for <span className="brand-text">every mood.</span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted sm:text-base">
            Whether you're looking for inspiration, entertainment
            or connection, there's an experience waiting for you.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-2xl border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              />
            ))}
          </div>
        ) : error ? (
          <p role="alert" className="text-center text-sm text-red-500">
            {error}
          </p>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const Icon = categoryIcons[category.slug] ?? Sparkles;

              return (
                <Link
                  key={category._id}
                  to={`/events?category=${encodeURIComponent(category._id)}`}
                  className="group flex items-center gap-5 rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A15B]/60 hover:shadow-lg sm:p-6"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#C6A15B]/10 text-[#B18D4C] transition-all duration-300 group-hover:bg-[#C6A15B] group-hover:text-[#17140E]">
                    <Icon size={25} strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold tracking-tight">
                      {category.name}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-muted">
                      {category.description}
                    </p>

                    <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#B18D4C]">
                      {category.eventCount} upcoming{" "}
                      {category.eventCount === 1 ? "event" : "events"}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="shrink-0 text-muted transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#B18D4C]"
                  />
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-sm text-muted">
            No categories are available at the moment.
          </p>
        )}
      </div>
    </section>
  );
};

export default CategorySection;
