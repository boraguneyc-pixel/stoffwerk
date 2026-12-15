"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ALL_SIZES, CATEGORIES } from "@/data/seed";
import { CATEGORY_LABELS, COPY, formatCurrency } from "@/lib/i18n";
import {
  getSizeStock,
  getTotalProductStock,
  useShopStore,
} from "@/lib/store";
import type { Category, SizeKey } from "@/types/shop";
import { ProductCard } from "./ProductCard";
import { useShopUI } from "./ShopShell";

type SortKey = "featured" | "newest" | "price_asc" | "price_desc";

interface LookIndexItem {
  code: string;
  productId: string;
  label: { en: string; de: string };
  desktopPos: string;
  alignRight?: boolean;
}

const LOOK_INDEX_ITEMS: LookIndexItem[] = [
  {
    code: "[01]",
    productId: "sw-chore-jacket",
    label: { en: "Chore Jacket", de: "Arbeitsjacke" },
    desktopPos: "right-[4%] top-[35%] lg:left-[76%] lg:right-auto lg:top-[36%]",
  },
  {
    code: "[02]",
    productId: "sw-overshirt",
    label: { en: "Twill Overshirt", de: "Twill-Overshirt" },
    desktopPos: "left-[32%] top-[39%] lg:left-[38.5%] lg:top-[40%]",
    alignRight: true,
  },
  {
    code: "[03]",
    productId: "sw-wool-trousers",
    label: { en: "Wool Trousers", de: "Wollhose" },
    desktopPos: "right-[4%] top-[63%] lg:left-[75.5%] lg:right-auto lg:top-[64%]",
  },
];

export function StorefrontView() {
  const { products, favorites, locale } = useShopStore();
  const { openQuickView } = useShopUI();

  const heroT = COPY[locale].hero;
  const fT = COPY[locale].filters;

  const [category, setCategory] = useState<Category | "All">("All");
  const [sizeFilter, setSizeFilter] = useState<SizeKey | "All">("All");
  const [colorFilter, setColorFilter] = useState<string | "All">("All");
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileFiltersOpen]);

  // Unique colorway swatches derived from active catalog
  const swatches = useMemo(() => {
    const map = new Map<
      string,
      { hex: string; nameEn: string; nameDe: string }
    >();
    for (const p of products) {
      if (!map.has(p.colorHex)) {
        map.set(p.colorHex, {
          hex: p.colorHex,
          nameEn: p.colorName.en,
          nameDe: p.colorName.de,
        });
      }
    }
    return Array.from(map.values());
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    for (const cat of CATEGORIES) {
      counts[cat] = products.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (sizeFilter !== "All") {
        if (!p.sizes.includes(sizeFilter)) return false;
        if (getSizeStock(p, sizeFilter) <= 0) return false;
      }
      if (colorFilter !== "All" && p.colorHex !== colorFilter) return false;
      if (inStockOnly && getTotalProductStock(p) <= 0) return false;
      if (savedOnly && !favorites.includes(p.id)) return false;
      if (q) {
        const haystack = [
          p.name.en,
          p.name.de,
          p.sku,
          p.category,
          p.material.en,
          p.material.de,
          p.colorName.en,
          p.colorName.de,
          `${p.gsm} gsm`,
          p.fit,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "featured") {
      sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    } else if (sortBy === "newest") {
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else if (sortBy === "price_asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }, [
    products,
    category,
    sizeFilter,
    colorFilter,
    search,
    inStockOnly,
    savedOnly,
    favorites,
    sortBy,
  ]);

  const activeFilterCount =
    Number(category !== "All") +
    Number(sizeFilter !== "All") +
    Number(colorFilter !== "All") +
    Number(search.trim() !== "") +
    Number(inStockOnly) +
    Number(savedOnly);

  const hasActiveFilters = activeFilterCount > 0;

  const activeSwatchObj = swatches.find((s) => s.hex === colorFilter) ?? null;
  const activeColorDisplay =
    hoveredColor ??
    (activeSwatchObj
      ? locale === "de"
        ? activeSwatchObj.nameDe
        : activeSwatchObj.nameEn
      : fT.allColors);

  function resetAllFilters() {
    setCategory("All");
    setSizeFilter("All");
    setColorFilter("All");
    setSearch("");
    setInStockOnly(false);
    setSavedOnly(false);
    setSortBy("featured");
  }

  // Asymmetric Lookbook Editorial Flow: first 2 featured garments in spacious duo row, remainder in 3-col gallery
  const useAsymmetricEditorial =
    !hasActiveFilters && sortBy === "featured" && filteredProducts.length >= 4;
  const featuredDuo = useAsymmetricEditorial
    ? filteredProducts.slice(0, 2)
    : [];
  const galleryGridItems = useAsymmetricEditorial
    ? filteredProducts.slice(2)
    : filteredProducts;

  const availableLookIndex = LOOK_INDEX_ITEMS.map((item) => ({
    ...item,
    product: products.find((p) => p.id === item.productId) ?? null,
  })).filter((x) => x.product !== null);

  function renderSidebarContent() {
    return (
      <div className="space-y-6">
        {/* Search Input */}
        <div>
          <label
            htmlFor="sw-archive-search"
            className="mb-2 block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]"
          >
            {locale === "de" ? "SUCHE" : "SEARCH"}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
            <input
              id="sw-archive-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={fT.searchPlaceholder}
              aria-label={fT.searchPlaceholder}
              className="h-9 w-full border border-[#27272A] bg-[#18181B] pl-8 pr-8 text-xs text-[#F5F5F3] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#F5F5F3]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Vertical Category List */}
        <div className="border-t border-[#27272A] pt-5">
          <div className="mb-2.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
            {locale === "de" ? "KATEGORIEN" : "CATEGORIES"}
          </div>
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => setCategory("All")}
                className={`flex w-full items-center justify-between border-l-2 py-1.5 pl-3 pr-1 text-left text-xs transition-colors ${
                  category === "All"
                    ? "border-[#3B82F6] bg-white/[0.04] font-medium text-[#F5F5F3]"
                    : "border-transparent text-[#A1A1AA] hover:text-[#F5F5F3]"
                }`}
              >
                <span>{fT.allCategories}</span>
                <span className="font-mono-tech text-[11px] text-[#71717A]">
                  {categoryCounts.All}
                </span>
              </button>
            </li>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex w-full items-center justify-between border-l-2 py-1.5 pl-3 pr-1 text-left text-xs transition-colors ${
                      active
                        ? "border-[#3B82F6] bg-white/[0.04] font-medium text-[#F5F5F3]"
                        : "border-transparent text-[#A1A1AA] hover:text-[#F5F5F3]"
                    }`}
                  >
                    <span>{CATEGORY_LABELS[cat][locale]}</span>
                    <span className="font-mono-tech text-[11px] text-[#71717A]">
                      {categoryCounts[cat] ?? 0}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* 3x2 Compact Size Matrix */}
        <div className="border-t border-[#27272A] pt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
              {fT.sizeLabel}
            </span>
            {sizeFilter !== "All" && (
              <button
                type="button"
                onClick={() => setSizeFilter("All")}
                className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#3B82F6] hover:text-[#60A5FA]"
              >
                {fT.allSizes}
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {ALL_SIZES.map((sz) => {
              const active = sizeFilter === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeFilter(active ? "All" : sz)}
                  className={`h-8 border font-mono-tech text-[11px] transition-colors ${
                    active
                      ? "border-[#3B82F6] bg-[#3B82F6] font-medium text-[#F5F5F3]"
                      : "border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#52525B] hover:text-[#F5F5F3]"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Color Swatch Palette with Live Hover Label */}
        <div className="border-t border-[#27272A] pt-5">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
              {fT.colorLabel}
            </span>
            <span className="truncate font-mono-tech text-[10px] text-[#A1A1AA]">
              {activeColorDisplay}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setColorFilter("All")}
              onMouseEnter={() => setHoveredColor(fT.allColors)}
              onMouseLeave={() => setHoveredColor(null)}
              title={fT.allColors}
              className={`h-6 border px-2 font-mono-tech text-[10px] uppercase tracking-[0.08em] transition-colors ${
                colorFilter === "All"
                  ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F5F5F3]"
                  : "border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#52525B] hover:text-[#F5F5F3]"
              }`}
            >
              {fT.allSizes}
            </button>
            {swatches.map((sw) => {
              const active = colorFilter === sw.hex;
              const label = locale === "de" ? sw.nameDe : sw.nameEn;
              return (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => setColorFilter(active ? "All" : sw.hex)}
                  onMouseEnter={() => setHoveredColor(label)}
                  onMouseLeave={() => setHoveredColor(null)}
                  onFocus={() => setHoveredColor(label)}
                  onBlur={() => setHoveredColor(null)}
                  title={label}
                  aria-label={label}
                  className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${
                    active
                      ? "ring-2 ring-[#3B82F6] ring-offset-2 ring-offset-[#121214]"
                      : "ring-1 ring-white/25 hover:ring-white/60"
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Toggles & Sort */}
        <div className="space-y-3 border-t border-[#27272A] pt-5">
          {/* In Stock Only Toggle */}
          <label className="flex cursor-pointer items-center justify-between border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#F5F5F3] transition-colors hover:border-[#52525B]">
            <span className="font-mono-tech text-[11px]">{fT.inStockOnly}</span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#3B82F6]"
            />
          </label>

          {/* Saved Wishlist Toggle */}
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`flex w-full items-center justify-between border px-3 py-2 font-mono-tech text-[11px] transition-colors ${
              savedOnly
                ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#F5F5F3]"
                : "border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#52525B] hover:text-[#F5F5F3]"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Heart
                className={`h-3.5 w-3.5 ${
                  savedOnly ? "text-[#3B82F6]" : "text-[#A1A1AA]"
                }`}
                fill={savedOnly ? "currentColor" : "none"}
              />
              <span>{fT.savedOnly}</span>
            </span>
            <span>({favorites.length})</span>
          </button>

          {/* Sort Select */}
          <div>
            <label
              htmlFor="sw-archive-sort"
              className="mb-1.5 block font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]"
            >
              {fT.sortLabel}
            </label>
            <select
              id="sw-archive-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-9 w-full border border-[#27272A] bg-[#18181B] px-2.5 font-mono-tech text-[11px] text-[#F5F5F3] focus:border-[#3B82F6] focus:outline-none"
            >
              <option value="featured">{fT.sortFeatured}</option>
              <option value="newest">{fT.sortNewest}</option>
              <option value="price_asc">{fT.sortPriceAsc}</option>
              <option value="price_desc">{fT.sortPriceDesc}</option>
            </select>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="flex w-full items-center justify-center gap-1.5 border border-[#27272A] bg-transparent py-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA] transition-colors hover:border-[#F5F5F3] hover:text-[#F5F5F3]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>
                {locale === "de" ? "Filter zurücksetzen" : "Reset Filters"}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0A0A0B]">
      {/* 90VH FULL-BLEED CINEMATIC EDITORIAL HERO */}
      <section
        id="lookbook"
        className="relative h-[90vh] min-h-[600px] max-h-[960px] w-full overflow-hidden border-b border-[#27272A] bg-[#0A0A0B]"
      >
        {/* Full-Bleed Editorial Lookbook Photograph (framed clear of top glass header) */}
        <div className="absolute inset-x-0 bottom-0 top-[68px] sm:top-[52px]">
          <Image
            src="/images/hero-editorial.webp"
            alt="STOFFWERK Archive 01 Runway Lookbook"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[66%_top] sm:object-[60%_top] lg:object-[center_top]"
          />
        </div>

        {/* Sculpted Dark Vignette Layers (Preserve Model Luminosity, Anchor Typography) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0A0A0B] via-[#0A0A0B]/40 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/40 via-32% to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#0A0A0B]/70 via-[#0A0A0B]/20 to-transparent lg:w-[54%]"
          aria-hidden="true"
        />

        {/* Interactive Desktop Look Index Hotspots Directly on Garments */}
        <div className="hidden md:block">
          {availableLookIndex.map((item) => (
            <button
              key={item.productId}
              type="button"
              onClick={() => openQuickView(item.productId)}
              data-testid={`look-index-${item.productId}`}
              className={`group/tag absolute z-10 inline-flex items-center gap-2 border border-white/20 bg-[#0A0A0B]/72 px-2.5 py-1.5 backdrop-blur-md transition-all hover:border-[#3B82F6] hover:bg-[#0A0A0B]/92 ${item.desktopPos}`}
            >
              {!item.alignRight && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3B82F6] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3B82F6]" />
                </span>
              )}
              <span className="font-mono-tech text-[10px] font-semibold tracking-[0.08em] text-[#60A5FA]">
                {item.code}
              </span>
              <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#F5F5F3]">
                {item.label[locale]}
              </span>
              {item.product && (
                <span className="hidden border-l border-white/15 pl-2 font-mono-tech text-[10px] text-[#A1A1AA] xl:inline">
                  {formatCurrency(item.product.price, locale)}
                </span>
              )}
              {item.alignRight && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#3B82F6] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#3B82F6]" />
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Hero Bottom Monumental Typography & Minimal CTAs */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-4 pb-8 sm:px-6 sm:pb-10 lg:flex-row lg:items-end lg:px-10 lg:pb-12">
            {/* Left: Monumental Display Lockup */}
            <div className="max-w-2xl">
              {/* Mobile Look Index Chips */}
              <div className="mb-4 flex flex-wrap items-center gap-1.5 md:hidden">
                {availableLookIndex.map((item) => (
                  <button
                    key={item.productId}
                    type="button"
                    onClick={() => openQuickView(item.productId)}
                    data-testid={`mobile-look-index-${item.productId}`}
                    className="inline-flex items-center gap-1.5 border border-white/20 bg-[#0A0A0B]/75 px-2 py-1 font-mono-tech text-[10px] text-[#F5F5F3] backdrop-blur-md active:border-[#3B82F6]"
                  >
                    <span className="text-[#60A5FA]">{item.code}</span>
                    <span>{item.label[locale]}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 font-mono-tech text-[10.5px] uppercase tracking-[0.18em] text-[#F5F5F3]/90 sm:text-xs">
                <span className="inline-block h-[1px] w-6 bg-[#3B82F6]" />
                <span>
                  {locale === "de"
                    ? `ARCHIV 01 — ${heroT.titleLine1.toUpperCase()} ${heroT.titleLine2.toUpperCase()}`
                    : `ARCHIVE 01 — ${heroT.titleLine1.toUpperCase()} ${heroT.titleLine2.toUpperCase()}`}
                </span>
              </div>

              <h1 className="mt-3 font-display text-[44px] font-bold uppercase leading-[0.88] tracking-[-0.04em] text-[#F5F5F3] sm:text-7xl lg:text-[86px]">
                STOFFWERK
              </h1>

              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                {heroT.subtitle}
              </p>
            </div>

            {/* Right: 2 Minimal Runway Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#archive"
                className="inline-flex items-center gap-2.5 bg-[#F5F5F3] px-5 py-3.5 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
              >
                <span>{heroT.ctaPrimary}</span>
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={2} />
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 border border-white/25 bg-[#0A0A0B]/65 px-5 py-3.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F5F5F3] backdrop-blur-md transition-colors hover:border-[#3B82F6] hover:text-[#60A5FA]"
              >
                <span>{locale === "de" ? "Studio-Admin" : "Studio Admin"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DARK ATELIER ARCHIVE — LEFT STICKY 260PX SIDEBAR + RIGHT ASYMMETRIC GALLERY */}
      <section
        id="archive"
        className="mx-auto max-w-[1440px] scroll-mt-20 px-4 py-10 sm:px-6 lg:px-10 lg:py-16"
      >
        {/* Mobile Filter Trigger Bar (< lg) */}
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#27272A] pb-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            data-testid="mobile-filters-btn"
            className="inline-flex items-center gap-2 border border-[#27272A] bg-[#121214] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#F5F5F3] transition-colors hover:border-[#52525B]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>
              {locale === "de" ? "FILTER" : "FILTERS"}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>

          <div className="flex items-center gap-2.5">
            <span className="font-mono-tech text-[11px] tracking-[0.08em] text-[#A1A1AA]">
              {fT.piecesShown(filteredProducts.length, products.length)}
            </span>
          </div>
        </div>

        {/* Desktop 260px Sticky Sidebar + Right Gallery Flow */}
        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10 xl:gap-12">
          {/* Desktop Sticky Atelier Index Sidebar */}
          <aside
            aria-label="Atelier Index Filters"
            className="hidden lg:block"
          >
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto border border-[#27272A] bg-[#121214] p-5">
              <div className="mb-5 flex items-center justify-between border-b border-[#27272A] pb-3">
                <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F5F5F3]">
                  01 / INDEX
                </span>
                <span className="font-mono-tech text-[10px] text-[#3B82F6]">
                  {fT.piecesShown(filteredProducts.length, products.length)}
                </span>
              </div>
              {renderSidebarContent()}
            </div>
          </aside>

          {/* Right Frameless Gallery Stage */}
          <div className="min-w-0">
            {/* Editorial Archive Header Row */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#27272A] pb-5">
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#3B82F6]">
                  {category === "All"
                    ? "COLLECTION 01 · FULL INDEX"
                    : `INDEX / ${CATEGORY_LABELS[category][locale].toUpperCase()}`}
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold uppercase tracking-[-0.02em] text-[#F5F5F3] sm:text-3xl">
                  {category === "All"
                    ? fT.archiveHeading
                    : CATEGORY_LABELS[category][locale]}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Active Removable Filter Pills */}
                {sizeFilter !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSizeFilter("All")}
                    className="inline-flex items-center gap-1.5 border border-[#3B82F6]/60 bg-[#3B82F6]/12 px-2.5 py-1 font-mono-tech text-[10px] text-[#F5F5F3] hover:bg-[#3B82F6]/25"
                  >
                    <span>
                      {fT.sizeLabel}: {sizeFilter}
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {activeSwatchObj && (
                  <button
                    type="button"
                    onClick={() => setColorFilter("All")}
                    className="inline-flex items-center gap-1.5 border border-[#3B82F6]/60 bg-[#3B82F6]/12 px-2.5 py-1 font-mono-tech text-[10px] text-[#F5F5F3] hover:bg-[#3B82F6]/25"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-white/30"
                      style={{ backgroundColor: activeSwatchObj.hex }}
                    />
                    <span>
                      {locale === "de"
                        ? activeSwatchObj.nameDe
                        : activeSwatchObj.nameEn}
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 border border-[#3B82F6]/60 bg-[#3B82F6]/12 px-2.5 py-1 font-mono-tech text-[10px] text-[#F5F5F3] hover:bg-[#3B82F6]/25"
                  >
                    <span>{fT.inStockOnly}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {savedOnly && (
                  <button
                    type="button"
                    onClick={() => setSavedOnly(false)}
                    className="inline-flex items-center gap-1.5 border border-[#3B82F6]/60 bg-[#3B82F6]/12 px-2.5 py-1 font-mono-tech text-[10px] text-[#F5F5F3] hover:bg-[#3B82F6]/25"
                  >
                    <span>{fT.savedOnly}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                <span className="hidden font-mono-tech text-[11px] tracking-[0.1em] text-[#71717A] lg:inline">
                  {fT.piecesShown(filteredProducts.length, products.length)}
                </span>
              </div>
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="border border-[#27272A] bg-[#121214] px-6 py-20 text-center">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                  0 / {products.length}
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F5F3]">
                  {fT.emptyTitle}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA]">
                  {fT.emptyBody}
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-6 bg-[#F5F5F3] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
                >
                  {fT.resetFilters}
                </button>
              </div>
            ) : (
              <div className="space-y-12">
                {/* Editorial 2-Column Featured Row (Asymmetric Lookbook Opening) */}
                {featuredDuo.length > 0 && (
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                    {featuredDuo.map((product, idx) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onQuickView={openQuickView}
                        editorialIndex={`FIG. 0${idx + 1}`}
                      />
                    ))}
                  </div>
                )}

                {featuredDuo.length > 0 && galleryGridItems.length > 0 && (
                  <div className="flex items-center gap-4">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                      {locale === "de"
                        ? "WEITERE ARCHIVSTÜCKE"
                        : "ARCHIVE EDITION"}
                    </span>
                    <div className="h-[1px] flex-1 bg-[#27272A]" />
                  </div>
                )}

                {/* 3-Column Rhythmic Gallery Grid */}
                <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                  {galleryGridItems.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={openQuickView}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Dark Slide-Over Filter Drawer (< lg) */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/80 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={locale === "de" ? "Filter" : "Filters"}
          onClick={() => setMobileFiltersOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-[320px] flex-col border-r border-[#27272A] bg-[#121214] text-[#F5F5F3]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#27272A] bg-[#0A0A0B] px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#3B82F6]" />
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em]">
                  {locale === "de" ? "ARCHIV-FILTER" : "ARCHIVE FILTERS"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center border border-[#27272A] bg-[#18181B] text-[#F5F5F3] hover:border-[#52525B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {renderSidebarContent()}
            </div>

            <div className="border-t border-[#27272A] bg-[#0A0A0B] p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full bg-[#F5F5F3] py-3 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
              >
                {locale === "de"
                  ? `${filteredProducts.length} TEILE ANZEIGEN`
                  : `VIEW ${filteredProducts.length} PIECES`}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
