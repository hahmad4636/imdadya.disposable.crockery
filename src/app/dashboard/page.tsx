"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  LogOut,
  Package,
  ShoppingBag,
  User,
  ArrowRight,
  Clock,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { useStore } from "@/components/StoreProvider";
import { formatPKR } from "@/lib/format";
import type { OrderStatus } from "@/types/store";

const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: "bg-secondary-container text-on-secondary-container",
  Confirmed: "bg-primary-container text-on-primary-container",
  Processing: "bg-primary-container text-on-primary-container",
  Dispatched: "bg-primary/15 text-primary",
  Delivered: "bg-primary text-on-primary",
  Cancelled: "bg-surface-high text-on-surface-variant",
};

export default function DashboardPage() {
  const { currentUser, orders, logout } = useStore();

  const myOrders = useMemo(() => {
    if (!currentUser) return orders;
    const matched = orders.filter(
      (o) =>
        o.customerEmail.toLowerCase() === currentUser.email.toLowerCase() ||
        o.customerId === currentUser.id
    );
    return currentUser.role === "admin" ? orders : matched;
  }, [orders, currentUser]);

  const totalSpent = useMemo(
    () => myOrders.reduce((s, o) => s + o.totalAmount, 0),
    [myOrders]
  );
  const pendingCount = useMemo(
    () =>
      myOrders.filter(
        (o) => o.status !== "Delivered" && o.status !== "Cancelled"
      ).length,
    [myOrders]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-low">
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Top Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-secondary">
              Customer Portal
            </span>
            <h1 className="font-display font-bold text-[32px] sm:text-[40px] leading-tight text-on-background">
              {currentUser ? `Welcome, ${currentUser.name}` : "My Orders & Account"}
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              {currentUser
                ? `${currentUser.businessName ? currentUser.businessName + " · " : ""}${currentUser.email}`
                : "Viewing recent store orders. Sign in to filter your personal account."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            {currentUser ? (
              <>
                {currentUser.role === "admin" && (
                  <Link
                    href="/admin"
                    className="h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center"
                  >
                    Open Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="h-10 px-4 rounded-lg border border-outline-variant bg-surface text-sm font-semibold text-on-surface hover:border-error hover:text-error inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                className="h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <User className="w-4 h-4" />
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-outline-variant bg-surface p-5">
            <div className="flex items-center justify-between text-on-surface-variant text-xs font-semibold">
              <span>Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-primary" />
            </div>
            <p className="font-display font-bold text-3xl text-on-background mt-2 tabular-nums">
              {myOrders.length}
            </p>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface p-5">
            <div className="flex items-center justify-between text-on-surface-variant text-xs font-semibold">
              <span>Active / In Progress</span>
              <Clock className="w-4 h-4 text-secondary" />
            </div>
            <p className="font-display font-bold text-3xl text-secondary mt-2 tabular-nums">
              {pendingCount}
            </p>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface p-5">
            <div className="flex items-center justify-between text-on-surface-variant text-xs font-semibold">
              <span>Total Order Value</span>
              <Package className="w-4 h-4 text-primary" />
            </div>
            <p className="font-mono-tabular font-bold text-2xl text-primary mt-2">
              {formatPKR(totalSpent)}
            </p>
          </div>
        </div>

        {/* My Orders Table */}
        <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-display font-bold text-xl text-on-background">
              My Orders
            </h2>
            <Link
              href="/products"
              className="text-sm font-semibold text-primary hover:text-secondary inline-flex items-center gap-1"
            >
              Place New Order
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display font-semibold text-xl text-on-background">
                No orders yet
              </p>
              <p className="text-sm text-on-surface-variant mt-1">
                Browse disposable plates, cups, and cartons to place your first order.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface-low border-b border-outline-variant text-xs uppercase tracking-wider text-on-surface-variant">
                  <tr>
                    <th className="px-5 py-3">Order ID</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Items</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Total</th>
                    <th className="px-5 py-3 text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {myOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-surface-low/60">
                      <td className="px-5 py-3.5 font-mono-tabular font-semibold text-on-background whitespace-nowrap">
                        {order.orderNumber}
                      </td>
                      <td className="px-5 py-3.5 text-on-surface-variant whitespace-nowrap">
                        {order.createdAt.slice(0, 10)}
                      </td>
                      <td className="px-5 py-3.5 text-on-surface-variant">
                        {order.items.length} item(s)
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="text-xs font-medium text-on-surface">
                          {order.paymentMethod}
                        </span>
                        <span
                          className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.paymentStatus === "Paid"
                              ? "bg-primary-container text-on-primary-container"
                              : "bg-secondary-container text-on-secondary-container"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            STATUS_STYLE[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-bold text-primary whitespace-nowrap">
                        {formatPKR(order.totalAmount)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/invoices/${order.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View / Print
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
