---
name: "Imdadiya Center Design System"
description: "Clean, modern, commercial design system for Imdadiya Center Disposable Crockery — a Pakistani wholesale and retail e-commerce store."
---

## Overview

Imdadiya Center Disposable Crockery serves restaurants, caterers, event planners, offices, and households across Pakistan with bulk and retail disposable tableware and food packaging. The interface is **Corporate / Modern** and **Clean**: crisp white surfaces keep product photography front and center, deep forest green conveys reliability and hygiene, and warm burnt-orange accents drive high-visibility commercial actions such as wholesale deals, cart additions, and bulk tier callouts.

## Colors

The palette pairs a pure white storefront canvas (`#FFFFFF`) with a trustworthy dark green primary (`#14532D`) and a high-contrast burnt-orange secondary (`#C2410C`) for promotions, wholesale savings, and urgent calls to action. Status and WhatsApp tokens support Pakistani e-commerce workflows (stock availability, order tracking, and direct WhatsApp ordering).

```yaml
colors:
  primary: "#14532D"
  on-primary: "#FFFFFF"
  primary-container: "#DCFCE7"
  on-primary-container: "#052E16"
  secondary: "#C2410C"
  on-secondary: "#FFFFFF"
  secondary-container: "#FFEDD5"
  on-secondary-container: "#7C2D12"
  accent: "#EA580C"
  on-accent: "#212121"
  whatsapp: "#15803D"
  on-whatsapp: "#FFFFFF"
  success: "#15803D"
  on-success: "#FFFFFF"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  background: "#FFFFFF"
  on-background: "#111827"
  surface: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F9FAFB"
  surface-container: "#F3F4F6"
  surface-container-high: "#E5E7EB"
  on-surface: "#111827"
  on-surface-variant: "#4B5563"
  outline: "#6B7280"
  outline-variant: "#E5E7EB"
```

## Typography

A geometric/neo-grotesque pairing balances commercial authority with crisp product scanning. **Afacad Flux** gives headlines and category banners strong, modern presence, **Instrument Sans** keeps product titles, descriptions, and checkout forms effortless to read, and **Spline Sans Mono** renders SKUs, order IDs, and tabular PKR pricing cleanly.

```yaml
typography:
  display-lg:
    fontFamily: "Afacad Flux"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Afacad Flux"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Afacad Flux"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Afacad Flux"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Afacad Flux"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The storefront uses a **Fixed-Max-Width Grid** (`1280px` max container) on desktop with a 12-column responsive structure that collapses cleanly to 2-column product grids and single-column forms on mobile (`390px`). A strict `4px`/`8px` spacing scale keeps product cards, category tiles, and admin tables aligned.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Cards and interactive surfaces rely on **Low-contrast outlines** (`1px solid` `outline-variant`) over pure white (`surface`) and subtle neutral containers (`surface-container-low`), paired with light ambient elevation only on hover states, sticky headers, and floating WhatsApp/modal layers. Avoid heavy drop shadows or glassmorphic blurs.

## Shapes

Clean, approachable **8px–12px** corner radii give product cards, inputs, and buttons a modern retail feel, while `full` pills are reserved for wholesale/retail badges, stock chips, and category filter pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate so shoppers can add items to cart, switch wholesale/retail quantities, and filter categories without lag.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Practical, trustworthy, and commercial—clear about pack counts, wholesale minimums, and PKR pricing without hype.
- **Capitalisation:** Title Case for navigation, product titles, and category names; Sentence case for descriptions, shipping notes, and form labels.
- **Currency & Units:** Always format prices as `PKR 1,250` with `tabular-nums`, and clearly state pack/carton units (e.g., `Pack of 50`, `Carton of 1,000`).
- **Button labels:** Action-oriented verb phrases (`Add to Cart`, `Shop Now`, `Order on WhatsApp`, `Request Bulk Quote`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
