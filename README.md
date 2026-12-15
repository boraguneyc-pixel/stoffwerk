# STOFFWERK — Dark Atelier Apparel Archive

> **Personal Demo / Portfolio Project · Fictional Apparel Brand · Zero backend · Data persists locally in `localStorage`**

A **Dark Atelier / Runway Noir** (SSENSE × Acne Studios Dark Archive) apparel storefront and client-side operations console built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Lucide React**. Engineered with obsidian matte surfaces (`#0A0A0B` / `#121214`), razor-sharp Zinc hairlines (`#27272A`), luminous alabaster studio photography plates (`#EFECE6`), monumental display typography (`Syne`, `Inter`, `JetBrains Mono` with `tabular-nums`), and instant English / German (`EN / DE`) localization.

**Live Demo:** [https://stoffwerk.vercel.app](https://stoffwerk.vercel.app) · **Studio Admin (No Login):** [https://stoffwerk.vercel.app/admin](https://stoffwerk.vercel.app/admin) · **Repository:** [github.com/boraguneyc-pixel/stoffwerk](https://github.com/boraguneyc-pixel/stoffwerk)

---

## Design System & Dark Atelier Architecture

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Obsidian Noir** | `#0A0A0B` | Primary canvas, frameless gallery backdrop, console ground |
| **Matte Graphite** | `#121214` / `#18181B` | Sticky index sidebar, slide-over drawers, modals, KPI cards, inputs |
| **Zinc Hairline** | `#27272A` / `#52525B` | 1px structural borders & hover dividers |
| **Chalk Bone** | `#F5F5F3` | Primary typography, high-contrast CTAs, active locale switch |
| **Muted Pewter** | `#A1A1AA` | Secondary editorial copy, technical labels, metadata |
| **Electric Workwear Cobalt** | `#3B82F6` / `#2563EB` | Active filter states, Look Index pins, DHL GoGreen bar, SEPA & `DEMO10` accents |
| **Signal Vermilion** | `#EF4444` | Low-stock (`≤ 2`) and sold-out size alerts, 2-click destructive confirmations |
| **Alabaster Lightbox Plate** | `#EFECE6` | Natural studio garment backdrop creating gallery lightbox contrast on `#0A0A0B` |

- **Typography (`next/font/google`):** `Syne` (monumental uppercase editorial display & section headings), `Inter` (clean body prose and garment titles), `JetBrains Mono` (`tabular-nums` for SKUs, GSM weights, measurements, sizes, prices, and `SW-DEMO-XXXX` order references).
- **Studio Visuals:** 1 full-bleed architectural editorial lookbook photograph (`public/images/hero-editorial.webp`) + 10 cohesive 3:4 studio garment packshots (`public/images/sw-*.webp`) displayed framelessly as high-contrast gallery plates.

---

## Layout & Key Features

### 1. Storefront, Lookbook Hero & Atelier Index (`/` & `/product/[id]`)
- **Transparent Overlaid Floating Header + Micro-Bar:** Translucent obsidian glass header (`bg-[#0A0A0B]/70 backdrop-blur-md border-b border-white/10`) beneath a refined top transparency micro-bar, featuring `STOFFWERK`, `ARCHIVE · LOOKBOOK · SIZE GUIDE · ADMIN`, instant `EN / DE` toggle, wishlist counter, and `BAG [0]`.
- **90vh Full-Bleed Cinematic Editorial Hero:** Full-bleed runway lookbook photograph with sculpted dark vignette transitions, monumental lower-left `STOFFWERK` display lockup, lower-right minimal runway CTAs (`EXPLORE ARCHIVE ↓`, `STUDIO ADMIN ↗`), and **3 interactive "Look Index" tags** (`[01] Chore Jacket`, `[02] Twill Overshirt`, `[03] Wool Trousers`) that open each garment's Quick-View directly from the photograph.
- **Sticky 260px Atelier Index Sidebar (`lg+`) & Mobile Slide-Over Filter Drawer (`< lg`):** Live search (garment, SKU, fabric, GSM), vertical category index with counts, compact 3×2 size matrix (`XS`, `S`, `M`, `L`, `XL`, `OS`), interactive color swatch palette with live hover colorway readout, `In stock only` toggle, `Saved (N)` filter, sort selector, and `Reset Filters`.
- **Frameless Asymmetric Gallery & Slide-Up Quick-Add Bar:** Opens with a 2-column featured editorial duo (`FIG. 01`, `FIG. 02`) flowing into a 3-column gallery grid. Garment plates carry only a minimal corner `SKU` and translucent heart icon, revealing a translucent dark glass **Quick-Add Size Bar + Quick View** on hover/focus (always accessible on mobile), paired with ultra-clean 2-line frameless metadata directly on `#0A0A0B`.
- **60/40 Sticky Split `/product/[id]` Page, Dark Quick-View & Size Guide (`cm`):** High-contrast studio plate paired with a sticky dark purchase column, struck-through/disabled sold-out sizes, inline validation when adding without selecting a size, interactive **`cm` Size Guide modal**, and **3 collapsible technical accordions** (`Fabric & GSM`, `Care & Longevity`, `Shipping & Demo Info`).

### 2. Dark Atelier Cart Drawer & Simulated Germany Checkout (`Simulated Demo · No real payment`)
- **Stock-Aware Bag Lines:** Tracks selected **size + colorway** per line with stock-capped quantity steppers.
- **Electric Cobalt Free Shipping Bar:** Live progress toward **€120.00** simulated free DHL GoGreen shipping (`€6.90` below threshold; automatically waived when Click & Collect is selected).
- **Demo Promo Code:** Apply **`DEMO10`** for an instant **10% simulated discount**.
- **6 Simulated German Payment Methods:**
  1. **PayPal** (`DE #1`)
  2. **Wero** (`SEPA Instant`)
  3. **SEPA-Überweisung** (`Vorkasse` — fictional IBAN `DE00 0000 0000 0000 0000 00` + high-contrast non-scannable SVG `Demo GiroCode / EPC-QR`)
  4. **Klarna / Kauf auf Rechnung** (`30 Tage Demo`)
  5. **Visa / Mastercard · Apple Pay / Google Pay** (`Demo`)
  6. **Click & Collect — Bar / Girocard im Studio** (`0 € Gebühr`)
- **Instant Local Receipt (`SW-DEMO-XXXX`):** Deducts purchased per-size quantities from local inventory, records the order into `localStorage`, and renders a dark digital receipt (with SEPA GiroCode summary when SEPA is selected).

### 3. Linear / Vercel-Style Dark Studio Admin (`/admin`, No Login Required)
- **Dark Operations KPI Cards (`#121214`):** Catalog SKUs, total units across all sizes, Signal Vermilion sold-out size alerts (+ low-stock count), and Electric Cobalt demo inventory valuation.
- **Dark Inventory Table:** Inline EUR price editing, **per-size interactive stock chips** (`XS`–`XL` / `OS`, `#EF4444` alerts at `0` stock), **visual stock bars**, **2-click safe delete**, **`Export JSON`**, and **`Reset Demo Data`**.
- **Right Slide-Over Editor Drawer:** Create or edit any garment inside a sleek right-docked dark slide-over drawer with built-in studio photo preset picker or custom URL.
- **Demo Orders Tab:** Dark receipt cards for all `SW-DEMO-XXXX` simulated orders with sizes, colorways, promo codes, and payment metadata.

### 4. Dual-Language (`EN / DE`) & Zero-Backend Persistence
- Instant `EN / DE` switcher in header and footer translating the entire UI, product descriptions, fabric/care notes, size guide, admin console, and currency formatting (`€245.00` vs `245,00 €`).
- SSR-safe client state managed with `localStorage` + React `useSyncExternalStore` (zero hydration mismatches, cross-tab sync, zero backend dependencies).

---

## Screenshots

| Dark Atelier Hero (`EN`) | Sticky Index Sidebar & Frameless Gallery (`EN`) |
| :---: | :---: |
| ![Storefront Hero](docs/screenshots/storefront-hero.png) | ![Storefront Catalog](docs/screenshots/storefront-catalog.png) |

| Dark Gallery Quick-View Modal | Dark Cart & Simulated DE Checkout (`DEMO10` + SEPA) |
| :---: | :---: |
| ![Product Quick-View Modal](docs/screenshots/product-modal.png) | ![Cart & Simulated Checkout](docs/screenshots/cart-checkout.png) |

| Dark Studio Admin Console (`/admin`) | German Locale (`DE`) |
| :---: | :---: |
| ![Studio Admin Panel](docs/screenshots/admin-panel.png) | ![German Locale View](docs/screenshots/german-locale.png) |

| Mobile Responsive (`390×844`) |
| :---: |
| ![Mobile View](docs/screenshots/mobile-view.png) |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Icons:** `lucide-react`
- **State & Persistence:** `localStorage` + `useSyncExternalStore`
- **Images:** Static `.webp` assets (`images: { unoptimized: true }`)

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quality Checks

```bash
npm run lint
npm run build
```

---

## Disclaimer

STOFFWERK is a **fictional apparel brand** created strictly as a personal portfolio and frontend architecture demonstration. No real orders, personal data storage, or financial transactions occur; all payment flows, IBAN/GiroCode displays, and inventory records are simulated locally inside your browser's `localStorage`.
