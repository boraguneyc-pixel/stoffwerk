"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Heart,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { ALL_SIZES, CATEGORIES } from "@/data/seed";
import { CATEGORY_LABELS, COPY } from "@/lib/i18n";
import {
  getSizeStock,
  getTotalProductStock,
  useShopStore,
} from "@/lib/store";
import type { Category, SizeKey } from "@/types/shop";
import { ProductCard } from "./ProductCard";
import { useShopUI } from "./ShopShell";

type SortKey = "featured" | "newest" | "price_asc" | "price_desc";

export function StorefrontView() {
  const { products, favorites, locale } = useShopStore();
  const { openQuickView } = useShopUI();

  const heroT = COPY[locale].hero;
  const fT = COPY[locale].filters;

  const [category, setCategory] = useState<Category | "All">("All");
  const [sizeFilter, setSizeFilter] = useState<SizeKey | "All">("All");
  const [colorFilter, setColorFilter] = useState<string | "All">("All");
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("featured");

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

  const hasActiveFilters =
    category !== "All" ||
    sizeFilter !== "All" ||
    colorFilter !== "All" ||
    search.trim() !== "" ||
    inStockOnly ||
    savedOnly;

  function resetAllFilters() {
    setCategory("All");
    setSizeFilter("All");
    setColorFilter("All");
    setSearch("");
    setInStockOnly(false);
    setSavedOnly(false);
    setSortBy("featured");
  }

  return (
    <div>
      {/* EDITORIAL LOOKBOOK HERO — SWISS ARCHITECTURAL GRID */}
      <section className="border-b border-[#D8D8D2] bg-[#F7F7F5]">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 border border-[#D8D8D2] bg-[#FFFFFF] lg:grid-cols-12">
            {/* Editorial Typography Column */}
            <div className="flex flex-col justify-between border-b border-[#D8D8D2] p-6 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div>
                <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#1D4E89]">
                  <span className="inline-block h-2 w-2 bg-[#1D4E89]" />
                  <span>{heroT.eyebrow}</span>
                </div>

                <h1 className="mt-6 font-display text-4xl font-medium leading-[1.04] tracking-[-0.03em] text-[#111111] sm:text-5xl">
                  {heroT.titleLine1}
                  <br />
                  {heroT.titleLine2}
                </h1>

                <p className="mt-5 max-w-md text-sm leading-relaxed text-[#5A5A56] sm:text-[15px]">
                  {heroT.subtitle}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 pt-6">
                <a
                  href="#archive"
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:border-[#1D4E89] hover:bg-[#1D4E89]"
                >
                  <span>{heroT.ctaPrimary}</span>
                  <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 border border-[#111111] bg-[#FFFFFF] px-5 py-3 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#111111] transition-colors hover:bg-[#ECECE8]"
                >
                  <span>{heroT.ctaSecondary}</span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            {/* Editorial Lookbook Image Column */}
            <div className="flex flex-col lg:col-span-7">
              <div className="relative aspect-[16/9] w-full flex-1 overflow-hidden bg-[#ECECE8]">
                <Image
                  src="/images/hero-editorial.webp"
                  alt="STOFFWERK Collection 01 Editorial Lookbook"
                  width={1600}
                  height={900}
                  priority
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D8D8D2] bg-[#F7F7F5] px-4 py-2.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                <span>LOOK 01–02 · SW-02-IND / SW-04-STN / SW-03-CHR</span>
                <span>ZÜRICH — BERLIN · ARCHIVE 01</span>
              </div>
            </div>
          </div>

          {/* 4-Cell Swiss Technical Index Strip */}
          <div className="mt-4 grid grid-cols-2 border border-[#D8D8D2] bg-[#FFFFFF] md:grid-cols-4">
            <div className="border-b border-r border-[#D8D8D2] p-4 md:border-b-0">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
                {heroT.spec1Label}
              </div>
              <div className="mt-1 font-mono-tech text-xs font-medium text-[#111111]">
                {heroT.spec1Value}
              </div>
            </div>
            <div className="border-b border-[#D8D8D2] p-4 md:border-b-0 md:border-r">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
                {heroT.spec2Label}
              </div>
              <div className="mt-1 font-mono-tech text-xs font-medium text-[#111111]">
                {heroT.spec2Value}
              </div>
            </div>
            <div className="border-r border-[#D8D8D2] p-4">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
                {heroT.spec3Label}
              </div>
              <div className="mt-1 font-mono-tech text-xs font-medium text-[#1D4E89]">
                {heroT.spec3Value}
              </div>
            </div>
            <div className="p-4">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
                {heroT.spec4Label}
              </div>
              <div className="mt-1 font-mono-tech text-xs font-medium text-[#111111]">
                {heroT.spec4Value}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATALOG & ARCHITECTURAL FILTER SYSTEM */}
      <section
        id="archive"
        className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8"
      >
        {/* Archive Heading & Count */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111111] pb-4">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#1D4E89]">
              01 / INDEX
            </div>
            <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#111111] sm:text-3xl">
              {fT.archiveHeading}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs tracking-[0.1em] text-[#5A5A56]">
              {fT.piecesShown(filteredProducts.length, products.length)}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#FFFFFF] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{fT.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mt-4 flex flex-wrap border border-[#D8D8D2] bg-[#FFFFFF]">
          <button
            type="button"
            onClick={() => setCategory("All")}
            className={`border-b border-r border-[#D8D8D2] px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.08em] transition-colors sm:border-b-0 ${
              category === "All"
                ? "bg-[#111111] text-[#FFFFFF]"
                : "text-[#5A5A56] hover:bg-[#ECECE8] hover:text-[#111111]"
            }`}
          >
            {fT.allCategories} ({categoryCounts.All})
          </button>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`border-b border-r border-[#D8D8D2] px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.08em] transition-colors last:border-r-0 sm:border-b-0 ${
                  active
                    ? "bg-[#111111] text-[#FFFFFF]"
                    : "text-[#5A5A56] hover:bg-[#ECECE8] hover:text-[#111111]"
                }`}
              >
                {CATEGORY_LABELS[cat][locale]} ({categoryCounts[cat] ?? 0})
              </button>
            );
          })}
        </div>

        {/* Control Matrix: Search, Size Filter, Color Swatch Palette, Toggles, Sort */}
        <div className="mt-3 grid grid-cols-1 gap-3 border border-[#D8D8D2] bg-[#ECECE8]/65 p-4 lg:grid-cols-12">
          {/* Search Input */}
          <div className="lg:col-span-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A5A56]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={fT.searchPlaceholder}
                aria-label={fT.searchPlaceholder}
                className="h-10 w-full border border-[#D8D8D2] bg-[#FFFFFF] pl-9 pr-8 text-xs text-[#111111] placeholder:text-[#5A5A56] focus:border-[#111111] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A5A56] hover:text-[#111111]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Size Filter Strip */}
          <div className="flex flex-wrap items-center gap-1.5 lg:col-span-4">
            <span className="mr-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
              {fT.sizeLabel}:
            </span>
            <button
              type="button"
              onClick={() => setSizeFilter("All")}
              className={`h-8 border px-2.5 font-mono-tech text-[11px] transition-colors ${
                sizeFilter === "All"
                  ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                  : "border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
              }`}
            >
              {fT.allSizes}
            </button>
            {ALL_SIZES.map((sz) => {
              const active = sizeFilter === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSizeFilter(active ? "All" : sz)}
                  className={`h-8 min-w-[34px] border px-2 font-mono-tech text-[11px] transition-colors ${
                    active
                      ? "border-[#1D4E89] bg-[#1D4E89] text-[#FFFFFF]"
                      : "border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>

          {/* Toggles + Sort */}
          <div className="flex flex-wrap items-center justify-between gap-2 lg:col-span-4 lg:justify-end">
            <label className="inline-flex h-8 cursor-pointer items-center gap-2 border border-[#D8D8D2] bg-[#FFFFFF] px-2.5 font-mono-tech text-[11px] text-[#111111]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1D4E89]"
              />
              <span>{fT.inStockOnly}</span>
            </label>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 border px-2.5 font-mono-tech text-[11px] transition-colors ${
                savedOnly
                  ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                  : "border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
              }`}
            >
              <Heart
                className="h-3 w-3"
                fill={savedOnly ? "currentColor" : "none"}
              />
              <span>
                {fT.savedOnly} ({favorites.length})
              </span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label={fT.sortLabel}
              className="h-8 border border-[#D8D8D2] bg-[#FFFFFF] px-2.5 font-mono-tech text-[11px] text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="featured">{fT.sortFeatured}</option>
              <option value="newest">{fT.sortNewest}</option>
              <option value="price_asc">{fT.sortPriceAsc}</option>
              <option value="price_desc">{fT.sortPriceDesc}</option>
            </select>
          </div>

          {/* Color Swatch Palette Row */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#D8D8D2] pt-3 lg:col-span-12">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
              {fT.colorLabel}:
            </span>
            <button
              type="button"
              onClick={() => setColorFilter("All")}
              className={`h-7 border px-2.5 font-mono-tech text-[10px] uppercase tracking-[0.06em] transition-colors ${
                colorFilter === "All"
                  ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                  : "border-[#D8D8D2] bg-[#FFFFFF] text-[#5A5A56] hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              {fT.allColors}
            </button>
            {swatches.map((sw) => {
              const active = colorFilter === sw.hex;
              const label = locale === "de" ? sw.nameDe : sw.nameEn;
              return (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => setColorFilter(active ? "All" : sw.hex)}
                  title={label}
                  className={`inline-flex h-7 items-center gap-1.5 border px-2 font-mono-tech text-[10px] transition-colors ${
                    active
                      ? "border-[#111111] bg-[#FFFFFF] text-[#111111] ring-1 ring-[#111111]"
                      : "border-[#D8D8D2] bg-[#FFFFFF]/80 text-[#5A5A56] hover:border-[#111111] hover:text-[#111111]"
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 border border-[#111111]/35"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 border border-[#D8D8D2] bg-[#FFFFFF] px-6 py-16 text-center">
            <h3 className="font-display text-xl font-medium text-[#111111]">
              {fT.emptyTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5A5A56]">
              {fT.emptyBody}
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 border border-[#111111] bg-[#111111] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:border-[#1D4E89] hover:bg-[#1D4E89]"
            >
              {fT.resetFilters}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
