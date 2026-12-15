"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronDown,
  Heart,
  Ruler,
  ShoppingBag,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  COPY,
  FIT_LABELS,
  formatCurrency,
} from "@/lib/i18n";
import {
  addToCart,
  getCartQtyForSize,
  getSizeStock,
  getTotalProductStock,
  toggleFavorite,
  useShopStore,
} from "@/lib/store";
import type { Product, SizeKey } from "@/types/shop";

interface ProductDetailViewProps {
  product: Product;
  mode: "modal" | "page";
  onOpenSizeGuide: (tab: "tops" | "trousers" | "accessories") => void;
  onAddedToBag?: () => void;
  onNavigate?: () => void;
}

type AccordionKey = "fabric" | "care" | "shipping";

export function ProductDetailView({
  product,
  mode,
  onOpenSizeGuide,
  onAddedToBag,
  onNavigate,
}: ProductDetailViewProps) {
  const { locale, cart, favorites } = useShopStore();
  const t = COPY[locale].detail;
  const cardT = COPY[locale].card;

  const [selectedSize, setSelectedSize] = useState<SizeKey | null>(null);
  const [sizeWarning, setSizeWarning] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "added" | "max">("idle");
  const [openAccordion, setOpenAccordion] = useState<AccordionKey | null>(
    "fabric"
  );

  const isFavorite = favorites.includes(product.id);
  const totalStock = getTotalProductStock(product);
  const selectedStock = selectedSize ? getSizeStock(product, selectedSize) : 0;
  const inBagForSelected = selectedSize
    ? getCartQtyForSize(cart, product.id, selectedSize)
    : 0;
  const atLimitForSelected =
    selectedSize !== null && inBagForSelected >= selectedStock;

  const sizeGuideTab: "tops" | "trousers" | "accessories" =
    product.category === "Trousers"
      ? "trousers"
      : product.category === "Accessories"
        ? "accessories"
        : "tops";

  function handleSelectSize(sz: SizeKey) {
    setSelectedSize(sz);
    setSizeWarning(false);
    setFeedback("idle");
  }

  function handleAddToBag() {
    if (!selectedSize) {
      setSizeWarning(true);
      return;
    }
    const res = addToCart(product.id, selectedSize, 1);
    if (res.ok) {
      setFeedback("added");
      setSizeWarning(false);
      onAddedToBag?.();
      window.setTimeout(() => {
        setFeedback((prev) => (prev === "added" ? "idle" : prev));
      }, 1800);
    } else if (res.reason === "max_stock") {
      setFeedback("max");
    }
  }

  function toggleAccordion(key: AccordionKey) {
    setOpenAccordion((curr) => (curr === key ? null : key));
  }

  const accordionTitles = {
    fabric: locale === "de" ? "Stoff & GSM" : "Fabric & GSM",
    care: locale === "de" ? "Pflege & Langlebigkeit" : "Care & Longevity",
    shipping: locale === "de" ? "Versand & Demo-Info" : "Shipping & Demo Info",
  };

  const shippingLines =
    locale === "de"
      ? [
          "Kostenloser simulierter DHL GoGreen Versand ab 120,00 € (darunter 6,90 €).",
          "Promo-Code DEMO10 für 10 % simulierten Rabatt im Warenkorb.",
          "6 simulierte deutsche Zahlungsarten (PayPal, Wero, SEPA, Klarna, Karte, Click & Collect).",
          "Client-Only Portfolio-Demo — lokale Speicherung über localStorage.",
        ]
      : [
          "Free simulated DHL GoGreen shipping on orders €120.00+ (€6.90 standard).",
          "Apply promo code DEMO10 in the bag for 10% simulated demo savings.",
          "6 simulated German payment methods (PayPal, Wero, SEPA, Klarna, Cards, Click & Collect).",
          "Zero-backend portfolio demo — all inventory updates persist locally in localStorage.",
        ];

  return (
    <div
      className={
        mode === "modal"
          ? "grid grid-cols-1 md:grid-cols-12"
          : "grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12"
      }
    >
      {/* Left: High-Contrast Studio Image Plate (60% on page, 5/12 in modal) */}
      <div
        className={
          mode === "modal"
            ? "relative border-b border-[#27272A] bg-[#EFECE6] md:col-span-5 md:border-b-0 md:border-r"
            : "relative lg:col-span-7"
        }
      >
        <div
          className={`relative aspect-[3/4] w-full overflow-hidden bg-[#EFECE6] ${
            mode === "page" ? "ring-1 ring-white/10" : "h-full"
          }`}
        >
          <Image
            src={product.image}
            alt={product.name[locale]}
            width={900}
            height={1200}
            priority={mode === "page"}
            className="h-full w-full object-cover"
          />

          {/* Top-Left Minimal SKU + Status */}
          <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
            <span className="bg-[#0A0A0B]/78 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#F5F5F3] backdrop-blur-sm">
              {product.sku}
            </span>
            {product.isNew && (
              <span className="bg-[#3B82F6] px-2 py-1 font-mono-tech text-[10px] font-medium uppercase tracking-[0.1em] text-[#F5F5F3]">
                {cardT.newBadge}
              </span>
            )}
            {totalStock === 0 ? (
              <span className="bg-[#EF4444] px-2 py-1 font-mono-tech text-[10px] font-medium uppercase tracking-[0.1em] text-[#F5F5F3]">
                {cardT.soldOut}
              </span>
            ) : totalStock <= 5 ? (
              <span className="bg-[#0A0A0B]/85 px-2 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#EF4444] backdrop-blur-sm">
                {cardT.lowStock}
              </span>
            ) : null}
          </div>

          {/* Top-Right Translucent Favorite Button */}
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFavorite ? cardT.favoriteRemove : cardT.favoriteAdd}
            className={`absolute right-4 top-4 flex h-9 w-9 items-center justify-center backdrop-blur-sm transition-colors ${
              isFavorite
                ? "bg-[#0A0A0B]/90 text-[#3B82F6] ring-1 ring-[#3B82F6]/60"
                : "bg-[#0A0A0B]/45 text-[#F5F5F3] hover:bg-[#0A0A0B]/85"
            }`}
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.75}
              fill={isFavorite ? "currentColor" : "none"}
            />
          </button>

          {/* Bottom-Left GSM Technical Caption */}
          <div className="pointer-events-none absolute bottom-4 left-4 bg-[#0A0A0B]/80 px-2.5 py-1 font-mono-tech text-[10.5px] text-[#F5F5F3] backdrop-blur-sm">
            {product.gsmLabel ?? `${product.gsm} GSM`} ·{" "}
            {product.materialShort[locale]}
          </div>
        </div>
      </div>

      {/* Right: Dark Purchase Column (Sticky 40% on page, 7/12 in modal) */}
      <div
        className={
          mode === "modal"
            ? "flex flex-col justify-between bg-[#121214] p-6 md:col-span-7"
            : "border border-[#27272A] bg-[#121214] p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-5"
        }
      >
        <div>
          {/* Category + Fit Row (extra right padding in modal so X button never collides) */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#A1A1AA] ${
              mode === "modal" ? "pr-12" : ""
            }`}
          >
            <span className="text-[#3B82F6]">
              {CATEGORY_LABELS[product.category][locale]}
            </span>
            <span>{FIT_LABELS[product.fit][locale]}</span>
          </div>

          {/* Title & Price */}
          <div className="mt-2.5 flex items-start justify-between gap-4 border-b border-[#27272A] pb-5">
            <h1 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#F5F5F3] sm:text-3xl">
              {product.name[locale]}
            </h1>
            <div className="shrink-0 font-mono-tech text-xl font-semibold text-[#F5F5F3] sm:text-2xl">
              {formatCurrency(product.price, locale)}
            </div>
          </div>

          {/* Editorial Description */}
          <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">
            {product.description[locale]}
          </p>

          {/* Colorway Strip */}
          <div className="mt-5 flex items-center justify-between border border-[#27272A] bg-[#18181B] px-3.5 py-2.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
              {t.specColor}
            </span>
            <div className="flex items-center gap-2 text-xs font-medium text-[#F5F5F3]">
              <span
                className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-white/30"
                style={{ backgroundColor: product.colorHex }}
              />
              <span>{product.colorName[locale]}</span>
            </div>
          </div>

          {/* Size Selector Matrix */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#F5F5F3]">
                {t.selectSize}
                {selectedSize && (
                  <span className="ml-2 font-normal text-[#60A5FA]">
                    — {selectedSize} ({t.inStockCount(selectedStock)})
                  </span>
                )}
              </span>

              <button
                type="button"
                onClick={() => onOpenSizeGuide(sizeGuideTab)}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#3B82F6] underline decoration-[#3B82F6]/50 underline-offset-4 transition-colors hover:text-[#60A5FA]"
              >
                <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.sizeGuideBtn}</span>
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {product.sizes.map((sz) => {
                const stock = getSizeStock(product, sz);
                const soldOut = stock === 0;
                const low = stock > 0 && stock <= 2;
                const active = selectedSize === sz;

                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={soldOut}
                    onClick={() => handleSelectSize(sz)}
                    className={`flex flex-col items-center justify-center border py-2.5 font-mono-tech transition-colors ${
                      soldOut
                        ? "cursor-not-allowed border-[#27272A]/60 bg-[#0A0A0B] text-[#52525B] line-through"
                        : active
                          ? "border-[#3B82F6] bg-[#3B82F6] text-[#F5F5F3]"
                          : "border-[#27272A] bg-[#18181B] text-[#F5F5F3] hover:border-[#52525B]"
                    }`}
                  >
                    <span className="text-xs font-medium">{sz}</span>
                    {!soldOut && low && (
                      <span
                        className={`mt-0.5 text-[9px] ${
                          active ? "text-white/85" : "text-[#EF4444]"
                        }`}
                      >
                        {t.leftCount(stock)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Inline Warning when adding without size */}
            {sizeWarning && (
              <div
                role="alert"
                className="mt-2.5 flex items-center gap-2 border border-[#EF4444]/60 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
                <span>{t.selectSizeWarning}</span>
              </div>
            )}

            {totalStock === 0 && (
              <div className="mt-2.5 border border-[#EF4444]/60 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]">
                {t.soldOutNotice}
              </div>
            )}

            {feedback === "max" && (
              <div className="mt-2.5 border border-[#EF4444]/60 bg-[#EF4444]/10 px-3 py-2 font-mono-tech text-[11px] text-[#FCA5A5]">
                {t.maxInBag}
              </div>
            )}
          </div>

          {/* Primary Add to Bag Action */}
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={totalStock === 0 || atLimitForSelected}
              onClick={handleAddToBag}
              className="flex flex-1 items-center justify-center gap-2 bg-[#F5F5F3] px-5 py-3.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3] disabled:cursor-not-allowed disabled:bg-[#27272A] disabled:text-[#71717A]"
            >
              {feedback === "added" ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.addedToBag}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                  <span>
                    {atLimitForSelected
                      ? t.maxInBag
                      : `${t.addToBag}${selectedSize ? ` · ${selectedSize}` : ""}`}
                  </span>
                </>
              )}
            </button>

            {mode === "modal" && (
              <Link
                href={`/product/${product.id}`}
                onClick={onNavigate}
                className="inline-flex items-center justify-center gap-1.5 border border-[#27272A] bg-[#18181B] px-4 py-3.5 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#F5F5F3] transition-colors hover:border-[#52525B]"
              >
                <span>{t.openFullPage}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Collapsible Technical Detail Accordions */}
          <div className="mt-6 divide-y divide-[#27272A] border-y border-[#27272A]">
            {/* 1. Fabric & GSM */}
            <div>
              <button
                type="button"
                aria-expanded={openAccordion === "fabric"}
                onClick={() => toggleAccordion("fabric")}
                className="flex w-full items-center justify-between py-3.5 text-left font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F5F3] transition-colors hover:text-[#60A5FA]"
              >
                <span>{accordionTitles.fabric}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${
                    openAccordion === "fabric" ? "rotate-180 text-[#3B82F6]" : ""
                  }`}
                />
              </button>
              {openAccordion === "fabric" && (
                <dl className="mb-4 space-y-2 border border-[#27272A] bg-[#0A0A0B] p-3.5 text-xs">
                  <div className="grid grid-cols-12 gap-2">
                    <dt className="col-span-4 font-mono-tech text-[10.5px] text-[#71717A]">
                      {t.specWeight}
                    </dt>
                    <dd className="col-span-8 font-mono-tech font-medium text-[#F5F5F3]">
                      {product.gsmLabel ?? `${product.gsm} GSM`}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 gap-2 border-t border-[#27272A]/70 pt-2">
                    <dt className="col-span-4 font-mono-tech text-[10.5px] text-[#71717A]">
                      {t.specMaterial}
                    </dt>
                    <dd className="col-span-8 text-[#F5F5F3]">
                      {product.material[locale]}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 gap-2 border-t border-[#27272A]/70 pt-2">
                    <dt className="col-span-4 font-mono-tech text-[10.5px] text-[#71717A]">
                      {t.specFit}
                    </dt>
                    <dd className="col-span-8 text-[#F5F5F3]">
                      {FIT_LABELS[product.fit][locale]}
                    </dd>
                  </div>
                  <div className="grid grid-cols-12 gap-2 border-t border-[#27272A]/70 pt-2">
                    <dt className="col-span-4 font-mono-tech text-[10.5px] text-[#71717A]">
                      {t.specOrigin}
                    </dt>
                    <dd className="col-span-8 text-[#A1A1AA]">
                      {product.origin[locale]}
                    </dd>
                  </div>
                </dl>
              )}
            </div>

            {/* 2. Care & Longevity */}
            <div>
              <button
                type="button"
                aria-expanded={openAccordion === "care"}
                onClick={() => toggleAccordion("care")}
                className="flex w-full items-center justify-between py-3.5 text-left font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F5F3] transition-colors hover:text-[#60A5FA]"
              >
                <span>{accordionTitles.care}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${
                    openAccordion === "care" ? "rotate-180 text-[#3B82F6]" : ""
                  }`}
                />
              </button>
              {openAccordion === "care" && (
                <ul className="mb-4 space-y-2 border border-[#27272A] bg-[#0A0A0B] p-3.5 text-xs leading-relaxed text-[#A1A1AA]">
                  {product.care[locale].map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="font-mono-tech text-[#3B82F6]">/</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* 3. Shipping & Demo Info */}
            <div>
              <button
                type="button"
                aria-expanded={openAccordion === "shipping"}
                onClick={() => toggleAccordion("shipping")}
                className="flex w-full items-center justify-between py-3.5 text-left font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F5F3] transition-colors hover:text-[#60A5FA]"
              >
                <span>{accordionTitles.shipping}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${
                    openAccordion === "shipping"
                      ? "rotate-180 text-[#3B82F6]"
                      : ""
                  }`}
                />
              </button>
              {openAccordion === "shipping" && (
                <ul className="mb-4 space-y-2 border border-[#27272A] bg-[#0A0A0B] p-3.5 text-xs leading-relaxed text-[#A1A1AA]">
                  {shippingLines.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="font-mono-tech text-[#3B82F6]">/</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
