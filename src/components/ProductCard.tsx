"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, PackageCheck, AlertTriangle } from "lucide-react";
import type { Product } from "@/data/catalog";
import { formatPKR } from "@/lib/format";

export type PricingMode = "retail" | "wholesale";

interface ProductCardProps {
  product: Product;
  pricingMode: PricingMode;
  onAddToCart: (product: Product, mode: PricingMode) => void;
}

export default function ProductCard({
  product,
  pricingMode,
  onAddToCart,
}: ProductCardProps) {
  const isWholesale = pricingMode === "wholesale";
  const displayPrice = isWholesale ? product.wholesalePrice : product.retailPrice;
  const displayUnit = isWholesale ? product.wholesaleUnit : product.retailUnit;
  const isLowStock = product.stockStatus === "low-stock";

  return (
    <article className="group rounded-xl border border-outline-variant bg-surface overflow-hidden flex flex-col transition-all duration-150 hover:border-primary/40 hover:shadow-[var(--shadow-card-hover)]">
      {/* Image Stage */}
      <Link
        href={`/products/${product.id}`}
        className="block relative aspect-square w-full bg-surface-low border-b border-outline-variant/60 overflow-hidden"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover group-hover:scale-[1.03] transition-transform duration-200"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2">
          {product.badge ? (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
                product.badge === "Low Stock"
                  ? "bg-secondary-container text-on-secondary-container"
                  : isWholesale
                  ? "bg-primary text-on-primary"
                  : "bg-secondary text-on-secondary"
              }`}
            >
              {isWholesale && product.badge !== "Low Stock"
                ? "Carton Deal"
                : product.badge}
            </span>
          ) : (
            <span />
          )}

          <span className="px-2 py-0.5 rounded-md bg-surface/95 border border-outline-variant font-mono-tabular text-[10px] font-medium text-on-surface-variant">
            {product.sku}
          </span>
        </div>
      </Link>

      {/* Details Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-on-surface-variant mb-1">
          <span className="truncate">{product.categoryLabel}</span>
          <span
            className={`inline-flex items-center gap-1 shrink-0 font-semibold ${
              isLowStock ? "text-warning" : "text-success"
            }`}
          >
            {isLowStock ? (
              <AlertTriangle className="w-3 h-3" />
            ) : (
              <PackageCheck className="w-3 h-3" />
            )}
            {isLowStock ? "Low Stock" : "In Stock"}
          </span>
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-sm sm:text-[15px] leading-snug text-on-background line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-on-surface-variant mt-1.5 truncate">
          {product.material} · {product.size}
        </p>

        {/* Price Block */}
        <div className="mt-auto pt-3.5 border-t border-outline-variant/60 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="font-mono-tabular font-bold text-lg sm:text-[19px] text-primary leading-none">
                {formatPKR(displayPrice)}
              </p>
              <p className="text-xs font-medium text-on-surface-variant mt-1">
                {displayUnit}
              </p>
            </div>
            {isWholesale ? (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container shrink-0">
                Min {product.wholesaleMinCartons} ctn
              </span>
            ) : (
              <span className="text-[11px] font-medium text-secondary shrink-0 text-right">
                Bulk available
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product, pricingMode)}
            className={`w-full h-10 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              isWholesale
                ? "bg-primary text-on-primary hover:bg-[#0f3f22]"
                : "bg-secondary text-on-secondary hover:bg-accent"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isWholesale ? "Add Carton" : "Add to Cart"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
