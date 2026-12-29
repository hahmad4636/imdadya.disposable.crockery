import React from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, FileText, Truck, BadgeCheck } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/format";

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative bg-surface border-b border-outline-variant overflow-hidden"
    >
      {/* Subtle architectural background grid tint */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:28px_28px] opacity-40 pointer-events-none"
      />
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary-container border border-primary/15 text-xs font-semibold tracking-wide">
              <BadgeCheck className="w-3.5 h-3.5 text-primary" />
              <span>Trusted Wholesale &amp; Retail Supplier Across Pakistan</span>
            </div>

            <h1 className="font-display font-bold text-[36px] leading-[40px] sm:text-[48px] sm:leading-[52px] tracking-[-0.5px] text-on-background">
              Hygienic Disposable Crockery for{" "}
              <span className="text-primary">Events, Catering</span> &amp;{" "}
              <span className="text-secondary">Everyday Use</span>
            </h1>

            <p className="text-base sm:text-[17px] leading-relaxed text-on-surface-variant max-w-xl">
              Shop food-grade disposable plates, paper cups, clear glasses, spoons,
              forks, tissue papers, aluminum foil, meal containers, ice cream cups,
              and wooden sticks — priced fairly in{" "}
              <span className="font-semibold text-on-surface">Pakistani Rupees (PKR)</span>{" "}
              for both single packs and bulk cartons.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#products"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-primary text-on-primary text-sm sm:text-base font-semibold hover:bg-[#0f3f22] transition-colors"
              >
                <span>Shop Products</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={buildWhatsAppLink(
                  "Assalam-o-Alaikum Imdadiya Center, I would like to request a wholesale bulk quote for disposable crockery."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-secondary text-on-secondary text-sm sm:text-base font-semibold hover:bg-accent transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Request Bulk Quote</span>
              </a>
            </div>

            {/* Key Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-outline-variant">
              <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <span>Food-Grade Certified</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                <Truck className="w-4 h-4 text-primary shrink-0" />
                <span>Same-Day Dispatch</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
                <span>Cash on Delivery</span>
              </div>
            </div>
          </div>

          {/* Right Hero Photography Column */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl border border-outline-variant bg-surface-low overflow-hidden shadow-[var(--shadow-card-hover)]">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/hero-tableware.jpg"
                  alt="Assortment of hygienic disposable plates, paper cups, wooden cutlery, aluminum foil containers, and napkins by Imdadiya Center"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              {/* Crisp floating info strip */}
              <div className="grid grid-cols-3 divide-x divide-outline-variant border-t border-outline-variant bg-surface px-2 py-3.5 text-center">
                <div>
                  <p className="font-display font-bold text-xl sm:text-2xl text-primary leading-none tabular-nums">
                    180+
                  </p>
                  <p className="text-[11px] sm:text-xs font-medium text-on-surface-variant mt-1">
                    Ready-Stock SKUs
                  </p>
                </div>
                <div>
                  <p className="font-display font-bold text-xl sm:text-2xl text-secondary leading-none tabular-nums">
                    Up to 25%
                  </p>
                  <p className="text-[11px] sm:text-xs font-medium text-on-surface-variant mt-1">
                    Carton Savings
                  </p>
                </div>
                <div>
                  <p className="font-display font-bold text-xl sm:text-2xl text-primary leading-none tabular-nums">
                    PKR
                  </p>
                  <p className="text-[11px] sm:text-xs font-medium text-on-surface-variant mt-1">
                    Proper Tax Invoices
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
