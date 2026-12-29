"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Printer, MessageCircle, CheckCircle2 } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { useStore } from "@/components/StoreProvider";
import { buildWhatsAppLink, formatPKR, WHATSAPP_DISPLAY } from "@/lib/format";

function InvoiceContent() {
  const params = useParams<{ orderId: string }>();
  const { orders } = useStore();

  const order = useMemo(
    () => orders.find((o) => o.id === params.orderId),
    [orders, params.orderId]
  );

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-low">
        <SiteHeader />
        <main className="flex-1 mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="font-display font-bold text-3xl text-on-background">
            Invoice Not Found
          </h1>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-low print:bg-white">
      <SiteHeader />

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8 print:p-0">
        {/* Action Bar (hidden on print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 print:hidden">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-surface-variant hover:text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            My Orders
          </Link>
          <div className="flex items-center gap-2">
            <a
              href={buildWhatsAppLink(
                `Assalam-o-Alaikum Imdadiya Center! Sharing my order invoice ${order.invoiceNumber} (${order.orderNumber}) totaling ${formatPKR(
                  order.totalAmount
                )}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-4 rounded-lg border border-whatsapp text-whatsapp bg-surface text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-primary-container/30"
            >
              <MessageCircle className="w-4 h-4" />
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#0f3f22] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <article className="rounded-2xl border border-outline-variant bg-surface p-6 sm:p-10 shadow-sm print:border-0 print:shadow-none print:rounded-none">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b-2 border-primary">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center font-display font-bold text-2xl shrink-0">
                IC
              </div>
              <div>
                <h1 className="font-display font-bold text-2xl text-primary leading-none">
                  Imdadiya Center
                </h1>
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-secondary mt-1">
                  Disposable Crockery
                </p>
                <p className="text-xs text-on-surface-variant mt-2">
                  Main Wholesale Market, Pakistan · {WHATSAPP_DISPLAY}
                  <br />
                  orders@imdadiyacenter.pk
                </p>
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                Sales Invoice
              </p>
              <p className="font-mono-tabular font-bold text-xl text-on-background">
                {order.invoiceNumber}
              </p>
              <p className="text-xs text-on-surface-variant font-mono-tabular">
                Order: {order.orderNumber}
              </p>
              <p className="text-xs text-on-surface-variant">
                Date: {order.createdAt.slice(0, 10)}
              </p>
              <span
                className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  order.paymentStatus === "Paid"
                    ? "bg-primary-container text-on-primary-container"
                    : "bg-secondary-container text-on-secondary-container"
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                {order.paymentStatus} · {order.paymentMethod}
              </span>
            </div>
          </div>

          {/* Bill To */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-outline-variant text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                Bill / Deliver To
              </p>
              <p className="font-bold text-on-background">{order.customerName}</p>
              {order.businessName && (
                <p className="text-on-surface font-medium">{order.businessName}</p>
              )}
              <p className="text-on-surface-variant mt-0.5">
                {order.shippingAddress}, {order.city}
              </p>
              <p className="text-on-surface-variant font-mono-tabular mt-0.5">
                {order.customerPhone}
              </p>
              <p className="text-on-surface-variant">{order.customerEmail}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                Order Status
              </p>
              <span className="inline-block px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-xs font-bold">
                {order.status}
              </span>
              {order.notes && (
                <p className="text-xs text-on-surface-variant mt-3">
                  <strong>Note:</strong> {order.notes}
                </p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="py-6 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-outline-variant text-xs uppercase tracking-wider text-on-surface-variant">
                  <th className="py-2.5 pr-4">SKU</th>
                  <th className="py-2.5 pr-4">Item Description</th>
                  <th className="py-2.5 pr-4">Unit</th>
                  <th className="py-2.5 pr-4 text-right">Qty</th>
                  <th className="py-2.5 pr-4 text-right">Rate (PKR)</th>
                  <th className="py-2.5 text-right">Amount (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {order.items.map((item, idx) => (
                  <tr key={`${item.sku}-${idx}`}>
                    <td className="py-3 pr-4 font-mono-tabular text-xs text-on-surface-variant whitespace-nowrap">
                      {item.sku}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-on-background">{item.name}</p>
                      <span className="text-[11px] uppercase font-semibold text-primary">
                        {item.mode}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-on-surface-variant whitespace-nowrap">
                      {item.unitLabel}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">
                      {item.quantity}
                    </td>
                    <td className="py-3 pr-4 text-right font-mono-tabular">
                      {item.unitPrice.toLocaleString("en-PK")}
                    </td>
                    <td className="py-3 text-right font-mono-tabular font-semibold">
                      {item.lineTotal.toLocaleString("en-PK")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end pt-4 border-t border-outline-variant">
            <div className="w-full sm:w-72 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Subtotal</span>
                <span className="font-mono-tabular font-semibold">
                  {formatPKR(order.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Delivery Charges</span>
                <span className="font-mono-tabular font-semibold">
                  {order.deliveryFee === 0 ? "FREE" : formatPKR(order.deliveryFee)}
                </span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-secondary">
                  <span>Wholesale Discount</span>
                  <span className="font-mono-tabular font-semibold">
                    −{formatPKR(order.discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t-2 border-primary text-base font-bold">
                <span>Grand Total</span>
                <span className="font-mono-tabular text-primary text-xl">
                  {formatPKR(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="mt-10 pt-5 border-t border-outline-variant text-center text-xs text-on-surface-variant">
            <p className="font-semibold text-on-background">
              Thank you for shopping with Imdadiya Center Disposable Crockery!
            </p>
            <p className="mt-1">
              This is a computer-generated invoice. All amounts are in Pakistani Rupees (PKR).
            </p>
          </div>
        </article>
      </main>
    </div>
  );
}

export default function InvoicePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-low" />}>
      <InvoiceContent />
    </Suspense>
  );
}
