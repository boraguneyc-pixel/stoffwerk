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
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="border border-[#D8D8D2] bg-[#FFFFFF] p-10 text-center">
          <div className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#B83B2A]">
            404 / SKU
          </div>
          <h1 className="mt-2 font-display text-2xl font-medium">
            {t.notFoundTitle}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5A5A56]">
            {t.notFoundBody}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#FFFFFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backToArchive}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb Bar */}
      <div className="mb-6 flex items-center justify-between border-b border-[#D8D8D2] pb-4">
        <Link
          href="/#archive"
          className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#5A5A56] transition-colors hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToArchive}</span>
        </Link>
        <span className="font-mono-tech text-xs text-[#5A5A56]">
          STOFFWERK / {product.sku}
        </span>
      </div>

      {/* Main Garment Specification & Purchase Surface */}
      <ProductDetailView
        product={product}
        mode="page"
        onOpenSizeGuide={(tab) => openSizeGuide(tab)}
        onAddedToBag={openCart}
      />

      {/* Related Archive Pieces */}
      {related.length > 0 && (
        <section className="mt-14">
          <div className="border-b border-[#111111] pb-3">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#1D4E89]">
              02 / STYLING
            </div>
            <h2 className="mt-1 font-display text-xl font-medium tracking-tight text-[#111111]">
              {t.relatedHeading}
            </h2>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
