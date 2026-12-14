"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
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

  return (
    <div
      className={
        mode === "modal"
          ? "grid grid-cols-1 md:grid-cols-12"
          : "grid grid-cols-1 border border-[#D8D8D2] bg-[#FFFFFF] lg:grid-cols-12"
      }
    >
      {/* Studio Image Panel */}
      <div
        className={`relative border-b border-[#D8D8D2] bg-[#ECECE8] md:border-b-0 md:border-r ${
          mode === "modal" ? "md:col-span-5" : "lg:col-span-6"
        }`}
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFECE6]">
          <Image
            src={product.image}
            alt={product.name[locale]}
            width={900}
            height={1200}
            className="h-full w-full object-cover"
          />

          {/* Top-left SKU & Status */}
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
            <span className="border border-[#111111]/20 bg-[#FFFFFF]/95 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#111111]">
              {product.sku}
            </span>
            {product.isNew && (
              <span className="border border-[#1D4E89] bg-[#1D4E89] px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#FFFFFF]">
                {cardT.newBadge}
              </span>
            )}
            {totalStock === 0 ? (
              <span className="border border-[#B83B2A] bg-[#B83B2A] px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#FFFFFF]">
                {cardT.soldOut}
              </span>
            ) : totalStock <= 5 ? (
              <span className="border border-[#B83B2A] bg-[#FFFFFF]/95 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#B83B2A]">
                {cardT.lowStock}
              </span>
            ) : null}
          </div>

          {/* Top-right Favorite */}
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFavorite ? cardT.favoriteRemove : cardT.favoriteAdd}
            className={`absolute right-4 top-4 flex h-9 w-9 items-center justify-center border transition-colors ${
              isFavorite
                ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                : "border-[#D8D8D2] bg-[#FFFFFF]/95 text-[#111111] hover:border-[#111111]"
            }`}
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.75}
              fill={isFavorite ? "currentColor" : "none"}
            />
          </button>

          {/* Bottom-left GSM Technical Tag */}
          <div className="absolute bottom-4 left-4 border border-[#111111]/15 bg-[#FFFFFF]/95 px-2.5 py-1 font-mono-tech text-[11px] text-[#111111]">
            {product.gsmLabel ?? `${product.gsm} GSM`} ·{" "}
            {product.materialShort[locale]}
          </div>
        </div>
      </div>

      {/* Specification & Selection Panel */}
      <div
        className={`flex flex-col justify-between bg-[#FFFFFF] ${
          mode === "modal" ? "p-6 md:col-span-7" : "p-6 sm:p-8 lg:col-span-6"
        }`}
      >
        <div>
          {/* Category + Fit Row */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#5A5A56] ${
              mode === "modal" ? "pr-12" : ""
            }`}
          >
            <span>{CATEGORY_LABELS[product.category][locale]}</span>
            <span>{FIT_LABELS[product.fit][locale]}</span>
          </div>

          {/* Title & Price */}
          <div className="mt-2 flex items-start justify-between gap-4 border-b border-[#D8D8D2] pb-4">
            <h1 className="font-display text-2xl font-medium tracking-tight text-[#111111] sm:text-3xl">
              {product.name[locale]}
            </h1>
            <div className="shrink-0 font-mono-tech text-xl font-semibold text-[#111111] sm:text-2xl">
              {formatCurrency(product.price, locale)}
            </div>
          </div>

          {/* Description */}
          <p className="mt-4 text-sm leading-relaxed text-[#5A5A56]">
            {product.description[locale]}
          </p>

          {/* Colorway */}
          <div className="mt-5 flex items-center justify-between border border-[#D8D8D2] bg-[#F7F7F5] px-3.5 py-2.5">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#5A5A56]">
              {t.specColor}
            </span>
            <div className="flex items-center gap-2 text-xs font-medium text-[#111111]">
              <span
                className="inline-block h-3.5 w-3.5 border border-[#111111]/35"
                style={{ backgroundColor: product.colorHex }}
              />
              <span>{product.colorName[locale]}</span>
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
                {t.selectSize}
                {selectedSize && (
                  <span className="ml-2 font-normal text-[#1D4E89]">
                    — {selectedSize} ({t.inStockCount(selectedStock)})
                  </span>
                )}
              </span>

              <button
                type="button"
                onClick={() => onOpenSizeGuide(sizeGuideTab)}
                className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#1D4E89] underline underline-offset-4 hover:text-[#111111]"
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
                        ? "cursor-not-allowed border-[#D8D8D2] bg-[#F7F7F5] text-[#5A5A56]/50 line-through"
                        : active
                          ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
                          : "border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]"
                    }`}
                  >
                    <span className="text-xs font-medium">{sz}</span>
                    {!soldOut && low && (
                      <span
                        className={`mt-0.5 text-[9px] ${
                          active ? "text-[#FFFFFF]/80" : "text-[#B83B2A]"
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
                className="mt-2.5 flex items-center gap-2 border border-[#B83B2A] bg-[#B83B2A]/8 px-3 py-2 text-xs text-[#B83B2A]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{t.selectSizeWarning}</span>
              </div>
            )}

            {totalStock === 0 && (
              <div className="mt-2.5 border border-[#B83B2A] bg-[#B83B2A]/8 px-3 py-2 text-xs text-[#B83B2A]">
                {t.soldOutNotice}
              </div>
            )}

            {feedback === "max" && (
              <div className="mt-2.5 border border-[#B83B2A] bg-[#B83B2A]/8 px-3 py-2 font-mono-tech text-[11px] text-[#B83B2A]">
                {t.maxInBag}
              </div>
            )}
          </div>

          {/* Primary Add to Bag Action */}
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={totalStock === 0 || atLimitForSelected}
              onClick={handleAddToBag}
              className="flex flex-1 items-center justify-center gap-2 border border-[#111111] bg-[#111111] px-5 py-3.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:border-[#1D4E89] hover:bg-[#1D4E89] disabled:cursor-not-allowed disabled:border-[#D8D8D2] disabled:bg-[#ECECE8] disabled:text-[#5A5A56]"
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
                className="inline-flex items-center justify-center gap-1.5 border border-[#D8D8D2] bg-[#FFFFFF] px-4 py-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#F7F7F5]"
              >
                <span>{t.openFullPage}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {/* Technical Spec Table */}
          <div className="mt-6 border-t border-[#D8D8D2] pt-5">
            <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
              {t.specsHeading}
            </div>
            <dl className="mt-3 divide-y divide-[#D8D8D2] border border-[#D8D8D2] text-xs">
              <div className="grid grid-cols-12 px-3 py-2">
                <dt className="col-span-4 font-mono-tech text-[11px] text-[#5A5A56]">
                  {t.specWeight}
                </dt>
                <dd className="col-span-8 font-mono-tech font-medium text-[#111111]">
                  {product.gsmLabel ?? `${product.gsm} GSM`}
                </dd>
              </div>
              <div className="grid grid-cols-12 px-3 py-2">
                <dt className="col-span-4 font-mono-tech text-[11px] text-[#5A5A56]">
                  {t.specMaterial}
                </dt>
                <dd className="col-span-8 text-[#111111]">
                  {product.material[locale]}
                </dd>
              </div>
              <div className="grid grid-cols-12 px-3 py-2">
                <dt className="col-span-4 font-mono-tech text-[11px] text-[#5A5A56]">
                  {t.specFit}
                </dt>
                <dd className="col-span-8 text-[#111111]">
                  {FIT_LABELS[product.fit][locale]}
                </dd>
              </div>
              <div className="grid grid-cols-12 px-3 py-2">
                <dt className="col-span-4 font-mono-tech text-[11px] text-[#5A5A56]">
                  {t.specOrigin}
                </dt>
                <dd className="col-span-8 text-[#111111]">
                  {product.origin[locale]}
                </dd>
              </div>
            </dl>
          </div>

          {/* Care Instructions */}
          <div className="mt-5">
            <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111111]">
              {t.careHeading}
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5A5A56]">
              {product.care[locale].map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="font-mono-tech text-[#1D4E89]">/</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
