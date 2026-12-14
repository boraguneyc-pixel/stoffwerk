"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useShopStore } from "@/lib/store";
import { ProductDetailView } from "./ProductDetailView";

interface ProductQuickViewModalProps {
  productId: string | null;
  onClose: () => void;
  onOpenSizeGuide: (tab: "tops" | "trousers" | "accessories") => void;
  onOpenCart: () => void;
}

export function ProductQuickViewModal({
  productId,
  onClose,
  onOpenSizeGuide,
  onOpenCart,
}: ProductQuickViewModalProps) {
  const { products } = useShopStore();
  const product = productId
    ? products.find((p) => p.id === productId) ?? null
    : null;

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#111111]/60 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={product.name.en}
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#111111] bg-[#FFFFFF]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center border border-[#111111] bg-[#FFFFFF] text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#FFFFFF]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <ProductDetailView
          product={product}
          mode="modal"
          onOpenSizeGuide={onOpenSizeGuide}
          onAddedToBag={() => {
            onClose();
            onOpenCart();
          }}
          onNavigate={onClose}
        />
      </div>
    </div>
  );
}
