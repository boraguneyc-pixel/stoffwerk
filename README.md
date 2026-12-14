# STOFFWERK — Independent Studio Apparel

> **Personal Demo / Portfolio Project · Fictional Apparel Brand · Zero backend · Data persists locally in `localStorage`**

A minimalist, Swiss / Architectural Fashion Editorial apparel storefront and inventory demo built from scratch with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Lucide React**. Designed with crisp 1px architectural grids, zero artificial shadows, generous whitespace, strict typographic hierarchy (`Space Grotesk`, `Inter`, `JetBrains Mono` with `tabular-nums`), and instant English / German (`EN / DE`) localization.

**Live Demo:** [https://stoffwerk-bora-f234.vercel.app](https://stoffwerk-bora-f234.vercel.app) · **Studio Admin (No Login):** [https://stoffwerk-bora-f234.vercel.app/admin](https://stoffwerk-bora-f234.vercel.app/admin) · **Repository:** [github.com/boraguneyc-pixel/stoffwerk](https://github.com/boraguneyc-pixel/stoffwerk)

---

## Design System & Visual Direction

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Gallery Alabaster** | `#F7F7F5` | Primary page canvas |
| **Studio White** | `#FFFFFF` | Cards, panels, modals, inputs |
| **Stone Band** | `#ECECE8` | Secondary structural bands, filter strip, footer |
| **Charcoal Ink** | `#111111` | Primary text, hairline borders, primary actions |
| **Muted Graphite** | `#5A5A56` | Secondary copy, metadata labels |
| **Workwear Indigo** | `#1D4E89` | Editorial accents, active size/shipping indicators, SEPA badges |
| **Studio Alert** | `#B83B2A` | Low-stock (`≤ 2`) and sold-out size alerts, destructive confirmations |

- **Typography (`next/font/google`):** `Space Grotesk` (headings), `Inter` (body copy), `JetBrains Mono` (`tabular-nums` for SKUs, GSM weights, measurements, sizes, prices, and order references).
- **Studio Visuals:** 1 bespoke architectural editorial lookbook hero (`hero-editorial.webp`) + 10 cohesive 3:4 ghost-mannequin studio garment packshots (`public/images/sw-*.webp`).

---

## Key Features

### 1. Storefront & Product Experience (`/` & `/product/[id]`)
- **Multi-Dimensional Filtering:** Category tabs (`Outerwear`, `Tops`, `Knitwear`, `Trousers`, `Accessories`), **per-size availability filter (`XS`, `S`, `M`, `L`, `XL`, `OS`)**, interactive **color swatch palette**, live search (title, SKU, fabric, GSM, colorway), **In stock only** toggle, **Saved / Wishlist** toggle, and sorting (`Featured`, `Newest`, `Price Low → High`, `Price High → Low`).
- **Studio Product Cards & Quick-Add:** Displays SKU, status badges (`NEW`, `LOW STOCK`, `SOLD OUT`), GSM & material pill (e.g., `280 GSM · Organic Cotton`), colorway swatch, fit label, wishlist heart toggle, **Quick-View modal**, and **1-click per-size quick-add** (with struck-through sold-out sizes).
- **Quick-View Modal & Dedicated `/product/[id]` Page:**
  - Interactive size selector with disabled/struck-through sold-out sizes, low-stock counters, and inline validation warning when adding without choosing a size.
  - **Interactive Size Guide Modal (`cm`)** with dedicated measurement tables for Tops/Outerwear/Knitwear, Trousers, and One-Size Accessories plus fit architecture notes (`Boxy`, `Relaxed`, `Tailored`).
  - Complete garment specification sheet (GSM weight, textile composition, fit, origin, and localized care instructions).

### 2. Cart Drawer & Simulated Germany Checkout (`Simulated Demo · No real payment`)
- **Stock-Aware Bag Lines:** Tracks selected **size + colorway** per line with stock-capped quantity steppers.
- **Free Shipping Progress Bar:** Live progress toward **€120.00** simulated free DHL GoGreen shipping (`€6.90` below threshold; automatically waived when Click & Collect is chosen).
- **Demo Promo Code:** Apply **`DEMO10`** for an instant **10% simulated discount**.
- **6 Simulated German Payment Methods:**
  1. **PayPal** (`DE #1`)
  2. **Wero** (`SEPA Instant`)
  3. **SEPA-Überweisung** (`Vorkasse` — fictional IBAN `DE00 0000 0000 0000 0000 00` + intentionally non-scannable SVG `Demo GiroCode / EPC-QR`)
  4. **Klarna / Kauf auf Rechnung** (`30 Tage Demo`)
  5. **Visa / Mastercard · Apple Pay / Google Pay** (`Demo`)
  6. **Click & Collect — Bar / Girocard im Studio** (`0 € Gebühr`)
- **Instant Local Receipt (`SW-DEMO-XXXX`):** Deducts purchased per-size quantities from local inventory, records the order into `localStorage`, and shows a compact receipt (including SEPA GiroCode summary when SEPA is selected).

### 3. One-Click Studio Admin (`/admin`, No Login Required)
- **KPI Strip:** Catalog SKUs, total units across all sizes, sold-out size alerts (+ low-stock count), and demo inventory valuation.
- **Inventory Management Table:** Inline EUR price editing, **per-size stock editors** (`XS`–`XL` / `OS`) with instant storefront sync, **Add / Edit Garment modal** (with built-in studio photo preset picker or custom URL), **2-click safe delete**, **`Export JSON`**, and **`Reset Demo Data`**.
- **Demo Orders Tab:** Lists all generated `SW-DEMO-XXXX` receipts with selected sizes, colorways, applied promo codes, and simulated payment methods.

### 4. Dual-Language (`EN / DE`) & Zero-Backend Persistence
- Instant `EN / DE` switcher in both header and footer translating the entire UI, product descriptions, fabric/care notes, size guide, admin panel, and currency formatting (`€245.00` vs `245,00 €`).
- SSR-safe client state managed with `localStorage` + React `useSyncExternalStore` (zero hydration mismatches, cross-tab sync, zero backend dependencies).

---

## Screenshots

| Storefront Hero (`EN`) | Studio Catalog & Filters (`EN`) |
| :---: | :---: |
| ![Storefront Hero](docs/screenshots/storefront-hero.png) | ![Storefront Catalog](docs/screenshots/storefront-catalog.png) |

| Product Quick-View Modal | Cart & Simulated DE Checkout (`DEMO10` + SEPA) |
| :---: | :---: |
| ![Product Quick-View Modal](docs/screenshots/product-modal.png) | ![Cart & Simulated Checkout](docs/screenshots/cart-checkout.png) |

| One-Click Studio Admin (`/admin`) | German Locale (`DE`) |
| :---: | :---: |
| ![Studio Admin Panel](docs/screenshots/admin-panel.png) | ![German Locale View](docs/screenshots/german-locale.png) |

| Mobile Responsive (`390px`) |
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
