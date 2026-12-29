"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  Phone,
  MessageCircle,
  Package,
} from "lucide-react";
import { buildWhatsAppLink, FREE_DELIVERY_THRESHOLD, formatPKR, WHATSAPP_DISPLAY } from "@/lib/format";

interface NavbarProps {
  cartCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenCart: () => void;
  onSelectCategory: (slug: string) => void;
}

const NAV_LINKS = [
  { label: "Home", href: "#top", slug: "all" },
  { label: "Categories", href: "#categories" },
  { label: "Products", href: "#products", slug: "all" },
  { label: "Wholesale Deals", href: "#wholesale" },
  { label: "Why Us", href: "#why-us" },
];

export default function Navbar({
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onSelectCategory,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const el = document.getElementById("products");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
      {/* Top Announcement Bar */}
      <div className="bg-primary text-on-primary">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-9 flex items-center justify-between text-xs font-medium">
          <p className="truncate flex items-center gap-2">
            <Package className="w-3.5 h-3.5 shrink-0 text-secondary-container" />
            <span>
              Free delivery on orders above{" "}
              <strong className="font-mono-tabular font-semibold">
                {formatPKR(FREE_DELIVERY_THRESHOLD)}
              </strong>{" "}
              across Pakistan · Wholesale Carton Rates Available
            </span>
          </p>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <a
              href={buildWhatsAppLink("Assalam-o-Alaikum, I need details about disposable crockery prices.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-secondary-container transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Order</span>
            </a>
            <span className="opacity-40">|</span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
              <Phone className="w-3 h-3" />
              {WHATSAPP_DISPLAY}
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href="#top"
          className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-[10px] bg-primary text-on-primary flex items-center justify-center font-display font-bold text-xl tracking-tight shadow-sm group-hover:bg-primary/90 transition-colors">
            IC
          </div>
          <div className="leading-tight">
            <span className="block font-display font-bold text-[19px] sm:text-[21px] text-primary tracking-tight leading-none">
              Imdadiya Center
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary mt-0.5">
              Disposable Crockery
            </span>
          </div>
        </Link>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex flex-1 max-w-md mx-4 relative"
          role="search"
        >
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search plates, paper cups, foil, containers..."
            aria-label="Search products"
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
          />
        </form>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => link.slug && onSelectCategory(link.slug)}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-on-surface-variant hover:text-primary hover:bg-primary-container/40 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#wholesale"
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-outline-variant text-sm font-semibold text-on-surface hover:border-primary hover:text-primary hover:bg-primary-container/30 transition-colors"
          >
            <User className="w-4 h-4" />
            <span>Account</span>
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-secondary text-on-secondary text-sm font-semibold hover:bg-accent transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-surface text-secondary font-mono-tabular text-xs font-bold">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-low transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="lg:hidden px-4 sm:px-6 pb-3">
        <form onSubmit={handleSearchSubmit} className="relative" role="search">
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search disposable plates, cups, foil..."
            aria-label="Search products"
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
          />
        </form>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-outline-variant bg-surface">
          <nav className="mx-auto max-w-[1280px] px-4 sm:px-6 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => {
                  if (link.slug) onSelectCategory(link.slug);
                  setMobileMenuOpen(false);
                }}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-on-surface hover:bg-primary-container/40 hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 mt-2 border-t border-outline-variant flex items-center justify-between gap-2">
              <a
                href={buildWhatsAppLink("Assalam-o-Alaikum, I want to place a wholesale order.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-whatsapp text-on-whatsapp text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
