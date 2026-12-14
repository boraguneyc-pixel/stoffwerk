"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Eye, Heart, Plus } from "lucide-react";
import { COPY, FIT_LABELS, formatCurrency } from "@/lib/i18n";
import {
  addToCart,
  getSizeStock,
  getTotalProductStock,
  toggleFavorite,
  useShopStore,
} from "@/lib/store";
import type { Product, SizeKey } from "@/types/shop";

interface ProductCardProps {
  product: Product;
  onQuickView: (productId: string) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { locale, favorites } = useShopStore();
  const t = COPY[locale].card;
  const [recentAddedSize, setRecentAddedSize] = useState<SizeKey | null>(null);

  const isFavorite = favorites.includes(product.id);
  const totalStock = getTotalProductStock(product);
  const isSoldOut = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 5;

  function handleQuickAdd(size: SizeKey) {
    const res = addToCart(product.id, size, 1);
    if (res.ok) {
      setRecentAddedSize(size);
      window.setTimeout(() => {
        setRecentAddedSize((curr) => (curr === size ? null : curr));
      }, 1500);
    }
  }

  return (
    <article className="group flex flex-col border border-[#D8D8D2] bg-[#FFFFFF] transition-colors hover:border-[#111111]">
      {/* 3:4 Studio Image Stage */}
      <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-[#D8D8D2] bg-[#EFECE6]">
        <Link
          href={`/product/${product.id}`}
          className="block h-full w-full"
          aria-label={product.name[locale]}
        >
          <Image
            src={product.image}
            alt={product.name[locale]}
            width={900}
            height={1200}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-left SKU + Status Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="border border-[#111111]/15 bg-[#FFFFFF]/95 px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] text-[#111111]">
            {product.sku}
          </span>
          {product.isNew && (
            <span className="border border-[#1D4E89] bg-[#1D4E89] px-1.5 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] text-[#FFFFFF]">
              {t.newBadge}
            </span>
          )}
          {isSoldOut ? (
            <span className="border border-[#B83B2A] bg-[#B83B2A] px-1.5 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] text-[#FFFFFF]">
              {t.soldOut}
            </span>
          ) : isLowStock ? (
            <span className="border border-[#B83B2A] bg-[#FFFFFF]/95 px-1.5 py-0.5 font-mono-tech text-[10px] tracking-[0.08em] text-[#B83B2A]">
              {t.lowStock}
            </span>
          ) : null}
        </div>

        {/* Top-right Favorite Heart */}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFavorite ? t.favoriteRemove : t.favoriteAdd}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center border transition-colors ${
            isFavorite
              ? "border-[#111111] bg-[#111111] text-[#FFFFFF]"
              : "border-[#D8D8D2] bg-[#FFFFFF]/95 text-[#111111] hover:border-[#111111]"
          }`}
        >
          <Heart
            className="h-3.5 w-3.5"
            strokeWidth={1.75}
            fill={isFavorite ? "currentColor" : "none"}
          />
        </button>

        {/* Bottom Fabric Weight / Material Pill + Quick View Trigger */}
        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span className="pointer-events-none border border-[#111111]/15 bg-[#FFFFFF]/95 px-2 py-1 font-mono-tech text-[10px] text-[#111111]">
            {product.gsmLabel ?? `${product.gsm} GSM`} ·{" "}
            {product.materialShort[locale]}
          </span>

          <button
            type="button"
            onClick={() => onQuickView(product.id)}
            data-testid={`quick-view-${product.id}`}
            className="inline-flex items-center gap-1 border border-[#111111] bg-[#FFFFFF]/95 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
          >
            <Eye className="h-3 w-3" strokeWidth={1.75} />
            <span>{t.quickView}</span>
          </button>
        </div>
      </div>

      {/* Architectural Content Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <Link
              href={`/product/${product.id}`}
              className="font-display text-base font-medium leading-snug tracking-tight text-[#111111] hover:text-[#1D4E89]"
            >
              {product.name[locale]}
            </Link>
            <span className="shrink-0 font-mono-tech text-sm font-semibold text-[#111111]">
              {formatCurrency(product.price, locale)}
            </span>
          </div>

          {/* Color Dot + Fit Metadata */}
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#5A5A56]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-3 w-3 shrink-0 border border-[#111111]/35"
                style={{ backgroundColor: product.colorHex }}
              />
              <span>{product.colorName[locale]}</span>
            </span>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em]">
              {FIT_LABELS[product.fit][locale]}
            </span>
          </div>
        </div>

        {/* Quick-Add Per-Size Matrix */}
        <div className="mt-4 border-t border-[#ECECE8] pt-3">
          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.08em]">
            <span className="text-[#5A5A56]">
              {recentAddedSize ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#1D4E89]">
                  <Check className="h-3 w-3" />
                  {t.addedSize(recentAddedSize)}
                </span>
              ) : (
                t.quickAddHint
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {product.sizes.map((sz) => {
              const stock = getSizeStock(product, sz);
              const disabled = stock === 0;
              const justAdded = recentAddedSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleQuickAdd(sz)}
                  title={
                    disabled
                      ? `${sz} — ${t.soldOut}`
                      : `${sz} (+1 · ${stock})`
                  }
                  className={`inline-flex h-7 min-w-[34px] items-center justify-center gap-0.5 border px-2 font-mono-tech text-[11px] transition-colors ${
                    disabled
                      ? "cursor-not-allowed border-[#ECECE8] bg-[#F7F7F5] text-[#5A5A56]/40 line-through"
                      : justAdded
                        ? "border-[#1D4E89] bg-[#1D4E89] text-[#FFFFFF]"
                        : "border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
                  }`}
                >
                  {justAdded ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <>
                      <span>{sz}</span>
                      {!disabled && (
                        <Plus className="h-2.5 w-2.5 opacity-50" />
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </article>
  );
}
