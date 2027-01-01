import React from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { buildWhatsAppLink, WHATSAPP_DISPLAY } from "@/lib/format";

export default function Footer() {
  return (
    <footer className="bg-surface-low border-t border-outline-variant text-on-surface">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="#top" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-[10px] bg-primary text-on-primary flex items-center justify-center font-display font-bold text-xl">
                IC
              </div>
              <div className="leading-tight">
                <span className="block font-display font-bold text-xl text-primary leading-none">
                  Imdadiya Center
                </span>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary mt-0.5">
                  Disposable Crockery
                </span>
              </div>
            </Link>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Your trusted Pakistani supplier of hygienic disposable tableware and
              food packaging — serving restaurants, caterers, offices, and households
              with honest PKR pricing.
            </p>
            <div className="flex flex-wrap gap-2">
              {["COD", "Bank Transfer", "JazzCash", "EasyPaisa"].map((method) => (
                <span
                  key={method}
                  className="px-2.5 py-1 rounded-md bg-surface border border-outline-variant text-[11px] font-semibold text-on-surface-variant"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display font-bold text-lg text-on-background mb-3">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-on-surface-variant">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <a
                    href="#products"
                    className="hover:text-primary transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-bold text-lg text-on-background mb-3">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm text-on-surface-variant">
              <li>
                <a href="#top" className="hover:text-primary transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#categories" className="hover:text-primary transition-colors">
                  All Categories
                </a>
              </li>
              <li>
                <a href="#wholesale" className="hover:text-primary transition-colors">
                  Wholesale &amp; Bulk Quotes
                </a>
              </li>
              <li>
                <a href="#why-us" className="hover:text-primary transition-colors">
                  About Imdadiya Center
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppLink("Assalam-o-Alaikum, I need help with my order.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  Track Order / Support
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg text-on-background mb-3">
              Contact Store
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-on-surface-variant">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>Main Wholesale Market, Pakistan (Nationwide Delivery)</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-on-surface-variant font-mono-tabular">
              <Phone className="w-4 h-4 text-primary shrink-0" />
              <span>{WHATSAPP_DISPLAY}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-on-surface-variant">
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <span>orders@imdadiyacenter.pk</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-on-surface-variant">
              <Clock className="w-4 h-4 text-primary shrink-0" />
              <span>Mon – Sat: 9:00 AM – 8:00 PM PKT</span>
            </div>
            <a
              href={buildWhatsAppLink("Assalam-o-Alaikum Imdadiya Center!")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-whatsapp text-on-whatsapp text-sm font-semibold hover:bg-primary transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-variant">
          <p>
            © 2026 Imdadiya Center Disposable Crockery. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="font-mono-tabular">Prices displayed in PKR</span>
            <Link
              href="/admin/login"
              className="text-outline hover:text-primary font-medium transition-colors"
            >
              Owner Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
