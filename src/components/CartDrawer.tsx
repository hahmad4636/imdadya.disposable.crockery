"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, MessageCircle, ArrowRight } from "lucide-react";
import type { Product } from "@/data/catalog";
import type { PricingMode } from "@/components/ProductCard";
import { buildWhatsAppLink, formatPKR, FREE_DELIVERY_THRESHOLD } from "@/lib/format";

export interface CartItem {
  key: string;
  product: Product;
  mode: PricingMode;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const unitPrice =
      item.mode === "wholesale"
        ? item.product.wholesalePrice
        : item.product.retailPrice;
    return sum + unitPrice * item.quantity;
  }, 0);

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const whatsappSummary = items
    .map((item) => {
      const unitLabel =
        item.mode === "wholesale"
          ? item.product.wholesaleUnit
          : item.product.retailUnit;
      const unitPrice =
        item.mode === "wholesale"
          ? item.product.wholesalePrice
          : item.product.retailPrice;
      return `• ${item.product.name} (${unitLabel}) × ${item.quantity} = ${formatPKR(
        unitPrice * item.quantity
      )}`;
    })
    .join("\n");

  const whatsappOrderUrl = buildWhatsAppLink(
    `Assalam-o-Alaikum Imdadiya Center! I would like to place this order:\n\n${whatsappSummary}\n\nSubtotal: ${formatPKR(
      subtotal
    )}`
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close cart overlay"
        className="fixed inset-0 bg-on-background/40 cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-surface h-full flex flex-col border-l border-outline-variant shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <h2 className="font-display font-bold text-xl text-on-background">
              Your Cart
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-mono-tabular text-xs font-bold">
              {items.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-lg border border-outline-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-low cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        <div className="px-5 py-3 bg-surface-low border-b border-outline-variant">
          <div className="flex items-center gap-2 text-xs font-medium text-on-surface mb-2">
            <Truck className="w-4 h-4 text-primary shrink-0" />
            {remainingForFreeDelivery === 0 ? (
              <span className="text-primary font-semibold">
                You unlocked Free Delivery across Pakistan!
              </span>
            ) : (
              <span>
                Add{" "}
                <strong className="font-mono-tabular text-secondary">
                  {formatPKR(remainingForFreeDelivery)}
                </strong>{" "}
                more for Free Delivery
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-surface-high overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-surface-low border border-outline-variant flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-outline" />
              </div>
              <p className="font-display font-semibold text-xl text-on-background">
                Your cart is empty
              </p>
              <p className="text-sm text-on-surface-variant mt-1 max-w-xs">
                Browse disposable plates, cups, containers, and bulk cartons to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-[#0f3f22] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => {
              const unitPrice =
                item.mode === "wholesale"
                  ? item.product.wholesalePrice
                  : item.product.retailPrice;
              const unitLabel =
                item.mode === "wholesale"
                  ? item.product.wholesaleUnit
                  : item.product.retailUnit;
              return (
                <div
                  key={item.key}
                  className="flex gap-3.5 pb-4 border-b border-outline-variant/70 last:border-b-0"
                >
                  <div className="relative w-20 h-20 rounded-lg bg-surface-low border border-outline-variant overflow-hidden shrink-0">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-on-background leading-snug line-clamp-2">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.product.name}`}
                        className="text-outline hover:text-error p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                          item.mode === "wholesale"
                            ? "bg-primary-container text-on-primary-container"
                            : "bg-secondary-container text-on-secondary-container"
                        }`}
                      >
                        {item.mode}
                      </span>
                      <span className="text-xs text-on-surface-variant truncate">
                        {unitLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-lg border border-outline-variant bg-surface">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-surface-low cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono-tabular font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center hover:bg-surface-low cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-mono-tabular font-bold text-sm text-primary">
                        {formatPKR(unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="p-5 border-t border-outline-variant bg-surface-low space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-on-surface-variant">Subtotal</span>
              <span className="font-mono-tabular font-bold text-lg text-on-background">
                {formatPKR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Delivery charges &amp; tax invoice calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={onClose}
              className="w-full h-11 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#0f3f22] transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-10 rounded-lg border border-whatsapp text-whatsapp text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-container/40 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Quick Order on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={onClearCart}
              className="w-full text-xs font-semibold text-on-surface-variant hover:text-error transition-colors cursor-pointer py-1"
            >
              Clear Cart
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
