"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  Truck,
  ShieldCheck,
  Wallet,
  Star,
  MessageCircle,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import HeroSection from "@/components/HeroSection";
import CategoryGrid from "@/components/CategoryGrid";
import ProductCard, { type PricingMode } from "@/components/ProductCard";
import WholesaleBanner from "@/components/WholesaleBanner";
import Footer from "@/components/Footer";
import { useStore } from "@/components/StoreProvider";
import {
  CATEGORIES,
  TESTIMONIALS,
  TRUST_PILLARS,
  type CategorySlug,
} from "@/data/catalog";
import { buildWhatsAppLink } from "@/lib/format";

function TrustIcon({ name }: { name: (typeof TRUST_PILLARS)[number]["icon"] }) {
  switch (name) {
    case "package":
      return <Package className="w-5 h-5 text-primary" />;
    case "truck":
      return <Truck className="w-5 h-5 text-primary" />;
    case "shield":
      return <ShieldCheck className="w-5 h-5 text-primary" />;
    case "wallet":
      return <Wallet className="w-5 h-5 text-primary" />;
  }
}

export default function StorefrontHome() {
  const { products, searchQuery, setSearchQuery, addToCart } = useStore();
  const [activeCategory, setActiveCategory] = useState<CategorySlug>("all");
  const [pricingMode, setPricingMode] = useState<PricingMode>("retail");

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "all" || product.category === activeCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.material.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />

        {/* Trust Pillars Strip */}
        <section
          id="why-us"
          aria-label="Store guarantees"
          className="bg-surface-low border-b border-outline-variant"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TRUST_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3.5 p-4 rounded-xl bg-surface border border-outline-variant"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
                    <TrustIcon name={pillar.icon} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-on-background leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CategoryGrid
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />

        {/* Featured Products */}
        <section
          id="products"
          className="bg-surface-low border-y border-outline-variant py-12 sm:py-14"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-[0.08em] text-secondary mb-1.5">
                  Fast-Moving Stock
                </span>
                <h2 className="font-display font-bold text-[28px] sm:text-[36px] leading-tight text-on-background">
                  Featured Products
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                  Switch between single retail packs and wholesale carton pricing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
                <div
                  className="inline-flex items-center p-1 rounded-full bg-surface border border-outline-variant"
                  role="tablist"
                  aria-label="Pricing mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pricingMode === "retail"}
                    onClick={() => setPricingMode("retail")}
                    className={`h-9 px-4 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      pricingMode === "retail"
                        ? "bg-secondary text-on-secondary"
                        : "text-on-surface-variant hover:text-on-background"
                    }`}
                  >
                    Retail Packs
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pricingMode === "wholesale"}
                    onClick={() => setPricingMode("wholesale")}
                    className={`h-9 px-4 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      pricingMode === "wholesale"
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:text-on-background"
                    }`}
                  >
                    Wholesale Cartons
                  </button>
                </div>

                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors"
                >
                  <span>Full Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-7">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant pr-1 shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filter:
              </span>
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  activeCategory === "all"
                    ? "bg-primary text-on-primary border-primary"
                    : "bg-surface text-on-surface-variant border-outline-variant hover:border-primary/40"
                }`}
              >
                All Products
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    activeCategory === cat.slug
                      ? "bg-primary text-on-primary border-primary"
                      : "bg-surface text-on-surface-variant border-outline-variant hover:border-primary/40"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-outline-variant bg-surface p-10 text-center">
                <p className="font-display font-semibold text-xl text-on-background">
                  No matching products found
                </p>
                <p className="text-sm text-on-surface-variant mt-1">
                  Try clearing your search or selecting another category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="mt-4 h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-[#0f3f22] transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredProducts.map((product) => (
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
        </section>

        <WholesaleBanner />

        {/* Customer Testimonials */}
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-14 pt-4">
          <div className="mb-8">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.08em] text-secondary mb-1.5">
              Trusted Across Pakistan
            </span>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] leading-tight text-on-background">
              What Our Wholesale Buyers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.author}
                className="rounded-xl border border-outline-variant bg-surface p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-0.5 text-secondary">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-secondary text-secondary"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-outline-variant/60 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-on-background">
                      {item.author}
                    </p>
                    <p className="text-xs text-on-surface-variant">{item.role}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-surface-low border border-outline-variant text-[11px] font-semibold text-on-surface-variant">
                    {item.city}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />

      <a
        href={buildWhatsAppLink(
          "Assalam-o-Alaikum Imdadiya Center! I have a question about your disposable crockery."
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Imdadiya Center on WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 h-12 px-4 rounded-full bg-whatsapp text-on-whatsapp text-sm font-semibold shadow-[var(--shadow-floating)] hover:bg-primary transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
