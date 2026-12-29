import React from "react";
import { Building2, UtensilsCrossed, PartyPopper, MessageCircle, ArrowRight } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/format";

const BULK_TIERS = [
  {
    label: "1 – 4 Cartons",
    discount: "Standard Wholesale",
    note: "Ideal for offices & small events",
  },
  {
    label: "5 – 14 Cartons",
    discount: "Save Extra 8%",
    note: "Popular with cafés & takeaways",
  },
  {
    label: "15+ Cartons",
    discount: "Custom Contract Rate",
    note: "Restaurants, halls & distributors",
  },
];

export default function WholesaleBanner() {
  return (
    <section id="wholesale" className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-12">
      <div className="rounded-2xl bg-primary text-on-primary border border-primary overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 lg:p-12 items-center">
          {/* Left Content */}
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-on-secondary text-xs font-bold uppercase tracking-wider">
              Bulk &amp; Catering Supply
            </span>

            <h2 className="font-display font-bold text-[30px] sm:text-[40px] leading-tight text-on-primary">
              Running a Restaurant, Catering Service, or Big Event?
            </h2>

            <p className="text-sm sm:text-base text-primary-container/90 leading-relaxed max-w-2xl">
              Get priority carton pricing, scheduled weekly restocks, proper PKR
              invoices, and dedicated WhatsApp ordering support across Pakistan.
            </p>

            <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-medium text-primary-container">
              <span className="inline-flex items-center gap-1.5">
                <UtensilsCrossed className="w-4 h-4 text-secondary-container" />
                Restaurants &amp; Cafés
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PartyPopper className="w-4 h-4 text-secondary-container" />
                Marriage Halls &amp; Caterers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-secondary-container" />
                Corporate Offices
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={buildWhatsAppLink(
                  "Assalam-o-Alaikum Imdadiya Center, I need wholesale carton pricing for my business."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-secondary text-on-secondary text-sm font-semibold hover:bg-accent transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </a>
              <a
                href="#products"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-surface text-primary text-sm font-semibold hover:bg-primary-container transition-colors"
              >
                <span>Browse Carton Deals</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Bulk Tiers Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl bg-surface text-on-surface p-5 sm:p-6 border border-outline-variant/20 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-secondary">
                Wholesale Volume Tiers
              </p>
              <div className="divide-y divide-outline-variant">
                {BULK_TIERS.map((tier) => (
                  <div
                    key={tier.label}
                    className="py-3.5 first:pt-2 last:pb-1 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-on-background">
                        {tier.label}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {tier.note}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container text-xs font-bold">
                      {tier.discount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
