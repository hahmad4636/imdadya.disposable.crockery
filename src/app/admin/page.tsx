"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Boxes,
  Plus,
  Minus,
  Trash2,
  FileText,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { useStore } from "@/components/StoreProvider";
import { CATEGORIES, type CategorySlug } from "@/data/catalog";
import { formatPKR } from "@/lib/format";
import type { OrderStatus } from "@/types/store";

type AdminTab = "overview" | "products" | "orders" | "stock" | "customers";

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Dispatched",
  "Delivered",
  "Cancelled",
];

export default function AdminDashboardPage() {
  const {
    products,
    orders,
    customers,
    updateOrderStatus,
    updatePaymentStatus,
    addProduct,
    deleteProduct,
    adjustStock,
    dbConnected,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Product Form State
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Exclude<CategorySlug, "all">>("plates");
  const [retailPrice, setRetailPrice] = useState("500");
  const [wholesalePrice, setWholesalePrice] = useState("4500");
  const [stockQty, setStockQty] = useState("100");
  const [material, setMaterial] = useState("Food-Grade Material");
  const [size, setSize] = useState("Standard");

  const stats = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + o.totalAmount, 0);
    const paidRevenue = orders
      .filter((o) => o.paymentStatus === "Paid")
      .reduce((s, o) => s + o.totalAmount, 0);
    const lowStock = products.filter((p) => p.stockQty <= 25);
    const pendingOrders = orders.filter((o) => o.status === "Pending").length;
    return { revenue, paidRevenue, lowStock, pendingOrders };
  }, [orders, products]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const catMeta = CATEGORIES.find((c) => c.slug === category) ?? CATEGORIES[0];
    addProduct({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      categoryLabel: catMeta.name,
      image: catMeta.image,
      retailPrice: Number(retailPrice) || 0,
      retailUnit: "Pack of 50",
      wholesalePrice: Number(wholesalePrice) || 0,
      wholesaleUnit: "Carton of 500",
      wholesaleMinCartons: 2,
      stockQty: Number(stockQty) || 0,
      material: material.trim(),
      size: size.trim(),
      isFeatured: false,
    });
    setSku("");
    setName("");
    setShowAddForm(false);
  };

  const TABS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "products", label: `Products (${products.length})`, icon: <Package className="w-4 h-4" /> },
    { id: "orders", label: `Orders (${orders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: "stock", label: `Stock (${stats.lowStock.length} low)`, icon: <Boxes className="w-4 h-4" /> },
    { id: "customers", label: `Customers (${customers.filter((c) => c.role === "customer").length})`, icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-surface-low">
      <SiteHeader />

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 space-y-6">
        {/* Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-secondary">
              Store Operations
            </span>
            <h1 className="font-display font-bold text-[32px] sm:text-[40px] leading-tight text-on-background">
              Admin Dashboard
            </h1>
            <p className="text-sm text-on-surface-variant">
              Manage products, PKR orders, invoices, customers, and warehouse stock.
            </p>
            <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-outline-variant bg-surface text-xs font-semibold">
              <span
                className={`w-2 h-2 rounded-full ${
                  dbConnected ? "bg-success" : "bg-warning"
                }`}
              />
              <span>
                {dbConnected
                  ? "Supabase PostgreSQL Connected (Live)"
                  : "Demo Mode (localStorage) — Add .env to go live"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setTab("products");
              setShowAddForm(true);
            }}
            className="h-10 px-4 rounded-lg bg-primary text-on-primary text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#0f3f22] cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap border transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-surface text-on-surface-variant border-outline-variant hover:border-primary/40"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-outline-variant bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>Total Revenue</span>
                  <TrendingUp className="w-4 h-4 text-primary" />
                </div>
                <p className="font-mono-tabular font-bold text-2xl text-primary mt-2">
                  {formatPKR(stats.revenue)}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">
                  Collected: {formatPKR(stats.paidRevenue)}
                </p>
              </div>
              <div className="rounded-xl border border-outline-variant bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>Orders</span>
                  <ShoppingBag className="w-4 h-4 text-secondary" />
                </div>
                <p className="font-display font-bold text-3xl text-on-background mt-2 tabular-nums">
                  {orders.length}
                </p>
                <p className="text-xs text-secondary font-medium mt-1">
                  {stats.pendingOrders} pending approval
                </p>
              </div>
              <div className="rounded-xl border border-outline-variant bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>Active Customers</span>
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <p className="font-display font-bold text-3xl text-on-background mt-2 tabular-nums">
                  {customers.filter((c) => c.role === "customer").length}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">
                  Wholesale &amp; retail accounts
                </p>
              </div>
              <div className="rounded-xl border border-outline-variant bg-surface p-5">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
                  <span>Low Stock Alerts</span>
                  <AlertTriangle className="w-4 h-4 text-warning" />
                </div>
                <p className="font-display font-bold text-3xl text-secondary mt-2 tabular-nums">
                  {stats.lowStock.length}
                </p>
                <p className="text-xs text-on-surface-variant mt-1">
                  Items at or below 25 units
                </p>
              </div>
            </div>

            {/* Recent Orders Snapshot */}
            <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
              <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
                <h2 className="font-display font-bold text-xl">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  Manage All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                    <tr>
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">City</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {orders.slice(0, 5).map((o) => (
                      <tr key={o.id}>
                        <td className="px-5 py-3 font-mono-tabular font-semibold">
                          {o.orderNumber}
                        </td>
                        <td className="px-5 py-3">{o.customerName}</td>
                        <td className="px-5 py-3 text-on-surface-variant">{o.city}</td>
                        <td className="px-5 py-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-xs font-semibold">
                            {o.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-mono-tabular font-bold text-primary">
                          {formatPKR(o.totalAmount)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/invoices/${o.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Invoice
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT TAB */}
        {tab === "products" && (
          <div className="space-y-5">
            {showAddForm && (
              <form
                onSubmit={handleAddProduct}
                className="rounded-xl border border-primary/40 bg-surface p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-xl text-primary">
                    Add New Product
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs font-semibold text-on-surface-variant hover:text-error cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <input
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="SKU (e.g. IC-PLT-10B)"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Product Name"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm lg:col-span-2"
                  />
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Exclude<CategorySlug, "all">)
                    }
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    type="number"
                    min="1"
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(e.target.value)}
                    placeholder="Retail PKR"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                  <input
                    required
                    type="number"
                    min="1"
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(e.target.value)}
                    placeholder="Wholesale Carton PKR"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    placeholder="Stock Qty"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                  <input
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="Size (e.g. 9 inch)"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm"
                  />
                  <input
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="Material"
                    className="h-10 px-3 rounded-lg bg-surface-low border border-outline-variant text-sm sm:col-span-2"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
                >
                  Save Product
                </button>
              </form>
            )}

            <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Retail</th>
                      <th className="px-4 py-3 text-right">Wholesale</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-surface-low/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-10 h-10 rounded-lg border border-outline-variant bg-surface-low overflow-hidden shrink-0">
                              <Image
                                src={p.image}
                                alt={p.name}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                            <span className="font-semibold text-on-background">
                              {p.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono-tabular text-xs text-on-surface-variant">
                          {p.sku}
                        </td>
                        <td className="px-4 py-3 text-on-surface-variant">
                          {p.categoryLabel}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                          {formatPKR(p.retailPrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-primary">
                          {formatPKR(p.wholesalePrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-bold">
                          <span
                            className={
                              p.stockQty <= 25 ? "text-secondary" : "text-primary"
                            }
                          >
                            {p.stockQty}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteProduct(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-surface-low cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ORDERS MANAGEMENT TAB */}
        {tab === "orders" && (
          <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3">Order / Invoice</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Total (PKR)</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-surface-low/50">
                      <td className="px-4 py-3">
                        <p className="font-mono-tabular font-bold">{o.orderNumber}</p>
                        <p className="font-mono-tabular text-xs text-on-surface-variant">
                          {o.invoiceNumber}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{o.customerName}</p>
                        <p className="text-xs text-on-surface-variant">
                          {o.city} · {o.customerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            updatePaymentStatus(
                              o.id,
                              o.paymentStatus === "Paid" ? "Unpaid" : "Paid"
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                            o.paymentStatus === "Paid"
                              ? "bg-primary-container text-on-primary-container"
                              : "bg-secondary-container text-on-secondary-container"
                          }`}
                        >
                          {o.paymentStatus} · {o.paymentMethod}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            updateOrderStatus(o.id, e.target.value as OrderStatus)
                          }
                          className="h-8 px-2.5 rounded-lg bg-surface-low border border-outline-variant text-xs font-semibold"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular font-bold text-primary">
                        {formatPKR(o.totalAmount)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/invoices/${o.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Print Invoice
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* STOCK MANAGEMENT TAB */}
        {tab === "stock" && (
          <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Current Qty</th>
                    <th className="px-4 py-3 text-right">Quick Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-semibold">{p.name}</td>
                      <td className="px-4 py-3 font-mono-tabular text-xs text-on-surface-variant">
                        {p.sku}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            p.stockQty <= 25
                              ? "bg-secondary-container text-on-secondary-container"
                              : "bg-primary-container text-on-primary-container"
                          }`}
                        >
                          {p.stockQty <= 25 ? "Low Stock" : "Healthy"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono-tabular font-bold text-base">
                        {p.stockQty}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, -10)}
                            className="h-7 px-2 rounded-md border border-outline-variant text-xs font-semibold hover:bg-surface-low cursor-pointer"
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, -1)}
                            className="w-7 h-7 rounded-md border border-outline-variant inline-flex items-center justify-center hover:bg-surface-low cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, 1)}
                            className="w-7 h-7 rounded-md border border-outline-variant inline-flex items-center justify-center hover:bg-surface-low cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustStock(p.id, 25)}
                            className="h-7 px-2.5 rounded-md bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                          >
                            +25
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* CUSTOMERS MANAGEMENT TAB */}
        {tab === "customers" && (
          <section className="rounded-xl border border-outline-variant bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-surface-low text-xs uppercase tracking-wider text-on-surface-variant border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3 text-right">Orders</th>
                    <th className="px-4 py-3 text-right">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {customers
                    .filter((c) => c.role === "customer")
                    .map((c) => (
                      <tr key={c.id} className="hover:bg-surface-low/50">
                        <td className="px-4 py-3 font-semibold">{c.name}</td>
                        <td className="px-4 py-3 text-on-surface-variant">
                          {c.businessName || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p>{c.email}</p>
                          <p className="font-mono-tabular text-on-surface-variant">
                            {c.phone}
                          </p>
                        </td>
                        <td className="px-4 py-3">{c.city}</td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                          {c.totalOrders}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-bold text-primary">
                          {formatPKR(c.totalSpent)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
