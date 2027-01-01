"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { useStore } from "@/components/StoreProvider";
import { PAKISTAN_CITIES } from "@/data/seed";
import { formatPKR, FREE_DELIVERY_THRESHOLD } from "@/lib/format";
import type { PaymentMethod } from "@/types/store";

const PAYMENT_METHODS: { id: PaymentMethod; desc: string }[] = [
  { id: "COD", desc: "Pay cash upon delivery at your doorstep" },
  { id: "Bank Transfer", desc: "Direct PKR bank transfer (invoice sent)" },
  { id: "JazzCash", desc: "Quick mobile wallet payment" },
  { id: "EasyPaisa", desc: "Fast EasyPaisa transfer" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, cartSubtotal, currentUser, placeOrder } = useStore();

  const [customerName, setCustomerName] = useState(currentUser?.name ?? "");
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? "");
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? "");
  const [businessName, setBusinessName] = useState(
    currentUser?.businessName ?? ""
  );
  const [city, setCity] = useState(currentUser?.city || "Lahore");
  const [shippingAddress, setShippingAddress] = useState(
    currentUser?.address ?? ""
  );
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [error, setError] = useState("");

  const deliveryFee =
    cartSubtotal === 0 || cartSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : 250;
  const discount = cartSubtotal >= 15000 ? Math.round(cartSubtotal * 0.05) : 0;
  const grandTotal = cartSubtotal + deliveryFee - discount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setError("Please fill in all required delivery fields.");
      return;
    }
    setError("");
    const order = placeOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      businessName: businessName.trim() || undefined,
      city,
      shippingAddress: shippingAddress.trim(),
      notes: notes.trim() || undefined,
      paymentMethod,
    });
    router.push(`/invoices/${order.id}`);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <SiteHeader />
        <main className="flex-1 mx-auto max-w-[1280px] px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display font-bold text-3xl text-on-background">
            Your cart is empty
          </h1>
          <p className="text-sm text-on-surface-variant mt-2">
            Add disposable crockery packs or cartons before proceeding to checkout.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-primary text-on-primary text-sm font-semibold"
          >
            Browse Products
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-low">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue Shopping
        </Link>

        <h1 className="font-display font-bold text-[32px] sm:text-[40px] text-on-background mb-6">
          Checkout &amp; Billing
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-xl border border-outline-variant bg-surface p-5 sm:p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-on-background">
                1. Customer &amp; Delivery Details
              </h2>

              {error && (
                <div className="p-3 rounded-lg bg-secondary-container text-on-secondary-container text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Muhammad Ahmed"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+92 331 4915312"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm font-mono-tabular focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Business / Catering Name (Optional)
                  </label>
                  <input
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Al-Noor Caterers"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Complete Delivery Address *
                  </label>
                  <input
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House/Shop #, Street, Sector / Town"
                    className="w-full h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-on-surface-variant mb-1.5">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred delivery timing, unloading instructions..."
                    className="w-full p-3 rounded-lg bg-surface-low border border-outline-variant text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-xl border border-outline-variant bg-surface p-5 sm:p-6 space-y-4">
              <h2 className="font-display font-bold text-xl text-on-background flex items-center gap-2">
                <Wallet className="w-5 h-5 text-primary" />
                2. Payment Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((pm) => {
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? "border-primary bg-primary-container/35 ring-2 ring-primary/15"
                          : "border-outline-variant bg-surface hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-on-background">
                          {pm.id}
                        </span>
                        {active && (
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1">
                        {pm.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5">
            <div className="rounded-xl border border-outline-variant bg-surface p-5 sm:p-6 sticky top-28 space-y-4">
              <h2 className="font-display font-bold text-xl text-on-background">
                Order Summary
              </h2>

              <div className="divide-y divide-outline-variant max-h-72 overflow-y-auto pr-1">
                {cartItems.map((item) => {
                  const price =
                    item.mode === "wholesale"
                      ? item.product.wholesalePrice
                      : item.product.retailPrice;
                  const unit =
                    item.mode === "wholesale"
                      ? item.product.wholesaleUnit
                      : item.product.retailUnit;
                  return (
                    <div key={item.key} className="py-3 flex gap-3 items-center">
                      <div className="relative w-14 h-14 rounded-lg border border-outline-variant bg-surface-low overflow-hidden shrink-0">
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-on-background truncate">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          {unit} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono-tabular font-semibold text-sm text-primary shrink-0">
                        {formatPKR(price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-outline-variant space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Subtotal</span>
                  <span className="font-mono-tabular font-semibold">
                    {formatPKR(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Delivery Fee</span>
                  <span className="font-mono-tabular font-semibold text-primary">
                    {deliveryFee === 0 ? "FREE" : formatPKR(deliveryFee)}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-secondary">
                    <span>Bulk Order Discount (5%)</span>
                    <span className="font-mono-tabular font-semibold">
                      −{formatPKR(discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t border-outline-variant text-base font-bold">
                  <span>Grand Total</span>
                  <span className="font-mono-tabular text-primary text-xl">
                    {formatPKR(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-lg bg-secondary text-on-secondary text-sm sm:text-base font-semibold hover:bg-accent transition-colors cursor-pointer"
              >
                Place Order &amp; Generate Invoice
              </button>

              <div className="flex items-center justify-center gap-4 text-xs text-on-surface-variant pt-1">
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-primary" /> Fast Dispatch
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Printable PKR Invoice
                </span>
              </div>
            </div>
          </aside>
        </form>
      </main>

      <Footer />
    </div>
  );
}
