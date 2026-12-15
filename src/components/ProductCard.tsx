"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Eye, Heart } from "lucide-react";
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
  editorialIndex?: string;
}

export function ProductCard({
  product,
  onQuickView,
  editorialIndex,
}: ProductCardProps) {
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
      }, 1600);
    }
  }

  return (
    <article className="group flex flex-col">
      {/* Frameless Luminous Gallery Lightbox Plate (#EFECE6 on #0A0A0B) */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFECE6] ring-1 ring-white/[0.08] transition-all duration-300 group-hover:ring-white/25">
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
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
        </Link>

        {/* Minimal Top-Left SKU Corner Mark (Zero Clutter) */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
          {editorialIndex && (
            <span className="bg-[#0A0A0B]/80 px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.12em] text-[#3B82F6] backdrop-blur-sm">
              {editorialIndex}
            </span>
          )}
          <span className="bg-[#0A0A0B]/70 px-2 py-0.5 font-mono-tech text-[10px] tracking-[0.1em] text-[#F5F5F3] backdrop-blur-sm">
            {product.sku}
          </span>
          {isSoldOut && (
            <span className="bg-[#EF4444]/90 px-1.5 py-0.5 font-mono-tech text-[9.5px] font-medium tracking-[0.1em] text-[#F5F5F3]">
              {t.soldOut}
            </span>
          )}
        </div>

        {/* Minimal Top-Right Translucent Heart Toggle */}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFavorite ? t.favoriteRemove : t.favoriteAdd}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center backdrop-blur-sm transition-all ${
            isFavorite
              ? "bg-[#0A0A0B]/90 text-[#3B82F6] ring-1 ring-[#3B82F6]/60"
              : "bg-[#0A0A0B]/40 text-[#F5F5F3] hover:bg-[#0A0A0B]/80"
          }`}
        >
          <Heart
            className="h-3.5 w-3.5"
            strokeWidth={1.75}
            fill={isFavorite ? "currentColor" : "none"}
          />
        </button>

        {/* Slide-Up Translucent Dark Quick-Add Size Bar + Quick View */}
        <div className="absolute inset-x-0 bottom-0 translate-y-0 border-t border-white/15 bg-[#0A0A0B]/92 p-2.5 backdrop-blur-md transition-all duration-150 lg:translate-y-1.5 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em]">
              {recentAddedSize ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#60A5FA]">
                  <Check className="h-3 w-3" />
                  {t.addedSize(recentAddedSize)}
                </span>
              ) : (
                <span className="text-[#A1A1AA]">
                  {locale === "de" ? "SCHNELLKAUF" : "QUICK ADD"}
                </span>
              )}
            </span>

            <button
              type="button"
              onClick={() => onQuickView(product.id)}
              data-testid={`quick-view-${product.id}`}
              className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#F5F5F3] transition-colors hover:text-[#60A5FA]"
            >
              <Eye className="h-3 w-3" strokeWidth={1.75} />
              <span>{t.quickView}</span>
            </button>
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
                    disabled ? `${sz} — ${t.soldOut}` : `${sz} (+1 · ${stock})`
                  }
                  className={`inline-flex h-7 min-w-[34px] flex-1 items-center justify-center border px-1.5 font-mono-tech text-[10.5px] transition-colors ${
                    disabled
                      ? "cursor-not-allowed border-white/5 bg-white/[0.03] text-[#71717A]/60 line-through"
                      : justAdded
                        ? "border-[#3B82F6] bg-[#3B82F6] text-[#F5F5F3]"
                        : "border-white/15 bg-white/[0.06] text-[#F5F5F3] hover:border-[#F5F5F3] hover:bg-[#F5F5F3] hover:text-[#0A0A0B]"
                  }`}
                >
                  {justAdded ? <Check className="h-3 w-3" /> : sz}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ultra-Clean 2-Line Frameless Metadata Directly on #0A0A0B */}
      <div className="pt-3.5">
        {/* Line 1: Garment Name + Tabular Mono Price */}
        <div className="flex items-baseline justify-between gap-3">
          <Link
            href={`/product/${product.id}`}
            className="truncate text-sm font-medium tracking-[-0.01em] text-[#F5F5F3] transition-colors hover:text-[#60A5FA]"
          >
            {product.name[locale]}
          </Link>
          <span className="shrink-0 font-mono-tech text-[13px] font-medium text-[#F5F5F3]">
            {formatCurrency(product.price, locale)}
          </span>
        </div>

        {/* Line 2: GSM · Material + Color Swatch Dot + Fit */}
        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 font-mono-tech text-[11px] text-[#A1A1AA]">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/30"
              style={{ backgroundColor: product.colorHex }}
              title={product.colorName[locale]}
            />
            <span className="truncate">
              {product.gsmLabel ?? `${product.gsm} GSM`} ·{" "}
              {product.materialShort[locale]}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.08em]">
            {isLowStock && !isSoldOut && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#EF4444]"
                title={t.lowStock}
              />
            )}
            <span className="text-[#71717A]">
              {FIT_LABELS[product.fit][locale]}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
