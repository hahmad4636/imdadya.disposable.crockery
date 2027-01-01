"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Phone,
  MessageCircle,
  Package,
  Lock,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import {
  buildWhatsAppLink,
  FREE_DELIVERY_THRESHOLD,
  formatPKR,
  WHATSAPP_DISPLAY,
} from "@/lib/format";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
];

export default function SiteHeader() {
  const router = useRouter();
  const { cartCount, searchQuery, setSearchQuery, setCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-sm border-b border-outline-variant print:hidden">
      {/* Top Bar */}
      <div className="bg-primary text-on-primary">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-9 flex items-center justify-between text-xs font-medium">
          <p className="truncate flex items-center gap-2">
            <Package className="w-3.5 h-3.5 shrink-0 text-secondary-container" />
            <span>
              Free delivery on orders above{" "}
              <strong className="font-mono-tabular font-semibold">
                {formatPKR(FREE_DELIVERY_THRESHOLD)}
              </strong>{" "}
              across Pakistan · Wholesale Carton Rates
            </span>
          </p>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <a
              href={buildWhatsAppLink(
                "Assalam-o-Alaikum, I need details about disposable crockery prices."
              )}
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

      {/* Main Bar */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-[10px] bg-primary text-on-primary flex items-center justify-center font-display font-bold text-xl tracking-tight group-hover:bg-primary/90 transition-colors">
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

        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex flex-1 max-w-md mx-4 relative"
          role="search"
        >
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search plates, paper cups, foil, containers..."
            aria-label="Search products"
            className="w-full h-10 pl-10 pr-4 rounded-lg bg-surface-low border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
          />
        </form>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-on-surface-variant hover:text-primary hover:bg-primary-container/40 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin/login"
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-outline-variant text-xs sm:text-sm font-semibold text-on-surface-variant hover:border-primary hover:text-primary hover:bg-primary-container/30 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Owner Login</span>
          </Link>

          <a
            href={buildWhatsAppLink(
              "Assalam-o-Alaikum Imdadiya Center! I would like to order disposable crockery."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-whatsapp text-sm font-semibold text-whatsapp hover:bg-primary-container/30 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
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

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-outline-variant bg-surface">
          <nav className="mx-auto max-w-[1280px] px-4 sm:px-6 py-3 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-on-surface hover:bg-primary-container/40 hover:text-primary transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={buildWhatsAppLink(
                "Assalam-o-Alaikum Imdadiya Center! I would like to order disposable crockery."
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-semibold text-whatsapp hover:bg-primary-container/40 transition-colors"
            >
              Order on WhatsApp
            </a>
            <Link
              href="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-semibold text-on-surface-variant hover:bg-primary-container/40 hover:text-primary transition-colors inline-flex items-center gap-2 border-t border-outline-variant mt-1 pt-3"
            >
              <Lock className="w-4 h-4" />
              <span>Owner Login</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
