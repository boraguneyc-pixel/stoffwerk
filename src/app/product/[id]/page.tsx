"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailView } from "@/components/ProductDetailView";
import { useShopUI } from "@/components/ShopShell";
import { COPY } from "@/lib/i18n";
import { useShopStore } from "@/lib/store";

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const { products, locale } = useShopStore();
  const { openCart, openQuickView, openSizeGuide } = useShopUI();
  const t = COPY[locale].detail;

  const product = useMemo(
    () => products.find((p) => p.id === params.id) ?? null,
    [products, params.id]
  );

  const related = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.id !== product.id);
    const diffCat = others.filter((p) => p.category !== product.category);
    const sameCat = others.filter((p) => p.category === product.category);
    return [...sameCat, ...diffCat].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="border border-[#27272A] bg-[#121214] p-12 text-center">
          <div className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#EF4444]">
            404 / SKU
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[#F5F5F3]">
            {t.notFoundTitle}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA]">
            {t.notFoundBody}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 bg-[#F5F5F3] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backToArchive}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      {/* Breadcrumb Bar */}
      <div className="mb-8 flex items-center justify-between border-b border-[#27272A] pb-4">
        <Link
          href="/#archive"
          className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#A1A1AA] transition-colors hover:text-[#F5F5F3]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToArchive}</span>
        </Link>
        <span className="font-mono-tech text-[11px] tracking-[0.1em] text-[#71717A]">
          STOFFWERK / <span className="text-[#F5F5F3]">{product.sku}</span>
        </span>
      </div>

      {/* 60/40 Sticky Split Garment Specification & Purchase Surface */}
      <ProductDetailView
        product={product}
        mode="page"
        onOpenSizeGuide={(tab) => openSizeGuide(tab)}
        onAddedToBag={openCart}
      />

      {/* Related Archive Pieces */}
      {related.length > 0 && (
        <section className="mt-20">
          <div className="border-b border-[#27272A] pb-4">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#3B82F6]">
              02 / STYLING
            </div>
            <h2 className="mt-1 font-display text-2xl font-semibold uppercase tracking-tight text-[#F5F5F3]">
              {t.relatedHeading}
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
