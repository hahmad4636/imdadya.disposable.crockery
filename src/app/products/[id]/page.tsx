"use client";

import React, { Suspense, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingCart,
  MessageCircle,
  PackageCheck,
  AlertTriangle,
  Truck,
  ShieldCheck,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import ProductCard, { type PricingMode } from "@/components/ProductCard";
import { useStore } from "@/components/StoreProvider";
import { buildWhatsAppLink, formatPKR } from "@/lib/format";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const { products, addToCart, setCartOpen } = useStore();
  const [mode, setMode] = useState<PricingMode>("retail");
  const [qty, setQty] = useState(1);

  const product = useMemo(
    () => products.find((p) => p.id === params.id),
    [products, params.id]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products.filter((p) => p.id !== product.id).slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <SiteHeader />
        <main className="flex-1 mx-auto max-w-[1280px] px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display font-bold text-3xl text-on-background">
            Product Not Found
          </h1>
          <p className="text-sm text-on-surface-variant mt-2">
            This item may have been removed or moved.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const activePrice =
    mode === "wholesale" ? product.wholesalePrice : product.retailPrice;
  const activeUnit =
    mode === "wholesale" ? product.wholesaleUnit : product.retailUnit;
  const isLowStock = product.stockStatus === "low-stock";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Products
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Image */}
          <div className="lg:col-span-6">
            <div className="relative aspect-square w-full rounded-2xl border border-outline-variant bg-surface-low overflow-hidden">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-secondary text-on-secondary text-xs font-semibold">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold mb-2">
                <span className="px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container">
                  {product.categoryLabel}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-surface-low border border-outline-variant font-mono-tabular text-on-surface-variant">
                  SKU: {product.sku}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                    isLowStock
                      ? "bg-secondary-container text-on-secondary-container"
                      : "bg-primary-container text-on-primary-container"
                  }`}
                >
                  {isLowStock ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <PackageCheck className="w-3.5 h-3.5" />
                  )}
                  {isLowStock
                    ? `Low Stock (${product.stockQty})`
                    : `In Stock (${product.stockQty})`}
                </span>
              </div>

              <h1 className="font-display font-bold text-[30px] sm:text-[40px] leading-tight text-on-background">
                {product.name}
              </h1>
              <p className="text-sm sm:text-base text-on-surface-variant mt-2 leading-relaxed">
                {product.description ||
                  `Commercial food-grade ${product.name.toLowerCase()} made from ${product.material.toLowerCase()}. Hygienically sealed and ideal for restaurants, catering halls, offices, and home events across Pakistan.`}
              </p>
            </div>

            {/* Tier Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode("retail")}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === "retail"
                    ? "border-secondary bg-secondary-container/30 ring-2 ring-secondary/15"
                    : "border-outline-variant bg-surface hover:border-secondary/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
                  Retail Pack
                </span>
                <p className="font-mono-tabular font-bold text-xl text-on-background mt-1">
                  {formatPKR(product.retailPrice)}
                </p>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {product.retailUnit}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("wholesale")}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  mode === "wholesale"
                    ? "border-primary bg-primary-container/40 ring-2 ring-primary/15"
                    : "border-outline-variant bg-surface hover:border-primary/40"
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  Wholesale Carton
                </span>
                <p className="font-mono-tabular font-bold text-xl text-primary mt-1">
                  {formatPKR(product.wholesalePrice)}
                </p>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {product.wholesaleUnit} · Min {product.wholesaleMinCartons} ctn
                </p>
              </button>
            </div>

            {/* Quantity & Add */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="inline-flex items-center justify-between sm:justify-start rounded-lg border border-outline-variant bg-surface h-12 px-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-surface-low cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-mono-tabular font-bold text-base">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-surface-low cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, mode, qty);
                  setCartOpen(true);
                }}
                className="flex-1 h-12 px-6 rounded-lg bg-primary text-on-primary text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#0f3f22] transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>
                  Add to Cart — {formatPKR(activePrice * qty)}
                </span>
              </button>
            </div>

            <a
              href={buildWhatsAppLink(
                `Assalam-o-Alaikum! I want to order ${qty} × ${product.name} (${activeUnit}, ${formatPKR(
                  activePrice
                )} each).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-lg border border-whatsapp text-whatsapp text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-container/30 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order Directly on WhatsApp</span>
            </a>

            {/* Specifications Table */}
            <div className="rounded-xl border border-outline-variant bg-surface-low p-5 space-y-3">
              <h2 className="font-display font-bold text-lg text-on-background">
                Product Specifications
              </h2>
              <dl className="divide-y divide-outline-variant text-sm">
                <div className="py-2 flex justify-between">
                  <dt className="text-on-surface-variant">Material</dt>
                  <dd className="font-semibold text-on-background">{product.material}</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-on-surface-variant">Size / Capacity</dt>
                  <dd className="font-semibold text-on-background">{product.size}</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-on-surface-variant">Retail Unit</dt>
                  <dd className="font-semibold text-on-background">{product.retailUnit}</dd>
                </div>
                <div className="py-2 flex justify-between">
                  <dt className="text-on-surface-variant">Wholesale Unit</dt>
                  <dd className="font-semibold text-on-background">{product.wholesaleUnit}</dd>
                </div>
              </dl>
              <div className="pt-2 flex flex-wrap gap-4 text-xs text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-primary" /> Same-day dispatch
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-primary" /> Food-grade certified
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        <section className="mt-14 pt-10 border-t border-outline-variant">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-on-background mb-6">
            Frequently Bought Together
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                pricingMode={mode}
                onAddToCart={(p, m) => addToCart(p, m)}
              />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ProductDetailContent />
    </Suspense>
  );
}
