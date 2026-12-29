"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES, type CategorySlug } from "@/data/catalog";
import { formatPKR } from "@/lib/format";

interface CategoryGridProps {
  activeCategory: CategorySlug;
  onSelectCategory: (slug: CategorySlug) => void;
}

export default function CategoryGrid({
  activeCategory,
  onSelectCategory,
}: CategoryGridProps) {
  const handleSelect = (slug: CategorySlug) => {
    onSelectCategory(slug);
    const el = document.getElementById("products");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="categories" className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-[0.08em] text-secondary mb-1.5">
            Complete Store Range
          </span>
          <h2 className="font-display font-bold text-[28px] sm:text-[36px] leading-tight text-on-background">
            Shop by Category
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant mt-1">
            Everything restaurants, caterers, offices, and households need in one place.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleSelect("all")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors cursor-pointer self-start sm:self-auto"
        >
          <span>View All Categories</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {CATEGORIES.map((category) => {
          const isSelected = activeCategory === category.slug;
          return (
            <button
              key={category.slug}
              type="button"
              onClick={() => handleSelect(category.slug)}
              className={`group text-left rounded-xl border bg-surface overflow-hidden transition-all duration-150 cursor-pointer flex flex-col ${
                isSelected
                  ? "border-primary ring-2 ring-primary/15 shadow-[var(--shadow-card-hover)]"
                  : "border-outline-variant hover:border-primary/50 hover:shadow-[var(--shadow-card-hover)]"
              }`}
            >
              <div className="relative aspect-square w-full bg-surface-low overflow-hidden border-b border-outline-variant/60">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
                <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-surface/95 border border-outline-variant text-[11px] font-semibold text-on-surface font-mono-tabular">
                  {category.productCount} items
                </span>
              </div>

              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <h3 className="font-display font-semibold text-[18px] leading-snug text-on-background group-hover:text-primary transition-colors">
                    {category.name}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-on-surface-variant mt-0.5 line-clamp-2">
                    {category.shortDesc}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60">
                  <span className="text-xs font-medium text-on-surface-variant">
                    From{" "}
                    <strong className="font-mono-tabular font-semibold text-primary">
                      {formatPKR(category.startingPrice)}
                    </strong>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-outline group-hover:text-secondary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
