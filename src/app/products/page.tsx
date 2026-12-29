"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import ProductCard, { type PricingMode } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { CATEGORIES, type CategorySlug } from "@/data/catalog";

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

export default function ProductsPage() {
  const { products, searchQuery, setSearchQuery, addToCart } = useStore();
  const [category, setCategory] = useState<CategorySlug>("all");
  const [pricingMode, setPricingMode] = useState<PricingMode>("retail");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (inStockOnly && p.stockStatus !== "in-stock") return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const priceKey =
      pricingMode === "wholesale" ? "wholesalePrice" : "retailPrice";

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a[priceKey] - b[priceKey];
      if (sortBy === "price-desc") return b[priceKey] - a[priceKey];
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
    });
  }, [products, searchQuery, category, inStockOnly, sortBy, pricingMode]);

  const resetFilters = () => {
    setSearchQuery("");
    setCategory("all");
    setInStockOnly(false);
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-outline-variant">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-secondary">
              Complete Catalog
            </span>
            <h1 className="font-display font-bold text-[32px] sm:text-[40px] leading-tight text-on-background">
              All Disposable Crockery
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Showing{" "}
              <strong className="font-mono-tabular text-on-background">
                {filtered.length}
              </strong>{" "}
              products priced in Pakistani Rupees (PKR).
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-full bg-surface-low border border-outline-variant self-start md:self-auto">
            <button
              type="button"
              onClick={() => setPricingMode("retail")}
              className={`h-9 px-4 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                pricingMode === "retail"
                  ? "bg-secondary text-on-secondary"
                  : "text-on-surface-variant"
              }`}
            >
              Retail Packs
            </button>
            <button
              type="button"
              onClick={() => setPricingMode("wholesale")}
              className={`h-9 px-4 rounded-full text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                pricingMode === "wholesale"
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant"
              }`}
            >
              Wholesale Cartons
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-3 space-y-5">
            <div className="rounded-xl border border-outline-variant bg-surface p-4 sm:p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              {/* Search */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Search Keyword / SKU
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. bagasse, IC-PLT"
                    className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Categories */}
              <div>
                <p className="text-xs font-semibold text-on-surface-variant mb-2">
                  Category
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setCategory("all")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                      category === "all"
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:bg-surface-low"
                    }`}
                  >
                    All Categories
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setCategory(cat.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors flex items-center justify-between ${
                        category === cat.slug
                          ? "bg-primary text-on-primary"
                          : "text-on-surface-variant hover:bg-surface-low"
                      }`}
                    >
                      <span className="truncate">{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Availability */}
              <label className="flex items-center gap-2.5 text-sm font-medium text-on-surface cursor-pointer pt-2 border-t border-outline-variant">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded"
                />
                <span>In Stock Only</span>
              </label>

              {/* Sort */}
              <div className="pt-2 border-t border-outline-variant">
                <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full h-9 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A – Z</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="rounded-xl border border-outline-variant bg-surface-low p-12 text-center">
                <p className="font-display font-bold text-2xl text-on-background">
                  No products match your filters
                </p>
                <p className="text-sm text-on-surface-variant mt-1">
                  Try clearing your keyword or selecting another category.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                >
                  Show All Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                {filtered.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    pricingMode={pricingMode}
                    onAddToCart={(p, m) => addToCart(p, m)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
