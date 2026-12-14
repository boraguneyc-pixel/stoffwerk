"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import {
  APPAREL_SIZES,
  CATEGORIES,
  STUDIO_IMAGE_PRESETS,
} from "@/data/seed";
import { CATEGORY_LABELS, COPY, FIT_LABELS } from "@/lib/i18n";
import { useShopStore } from "@/lib/store";
import type { Category, FitType, Product, SizeKey } from "@/types/shop";

interface AdminProductModalProps {
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
}

const FITS: FitType[] = ["Boxy", "Relaxed", "Tailored", "One Size"];

function makeDefaultSku(): string {
  return `SW-${Math.floor(11 + Math.random() * 88)}-STD`;
}

function buildProductId(nameEn: string): string {
  const slug = nameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `sw-${slug || "piece"}-${Date.now().toString(36).slice(-4)}`;
}

export function AdminProductModal({
  editingProduct,
  onClose,
  onSave,
}: AdminProductModalProps) {
  const { locale } = useShopStore();
  const t = COPY[locale].admin;

  const [sku, setSku] = useState(() => editingProduct?.sku ?? makeDefaultSku());
  const [category, setCategory] = useState<Category>(
    () => editingProduct?.category ?? "Tops"
  );
  const [fit, setFit] = useState<FitType>(() => editingProduct?.fit ?? "Boxy");
  const [price, setPrice] = useState(() =>
    editingProduct ? String(editingProduct.price) : "125"
  );
  const [gsm, setGsm] = useState(() =>
    editingProduct ? String(editingProduct.gsm) : "300"
  );
  const [colorHex, setColorHex] = useState(
    () => editingProduct?.colorHex ?? "#1D4E89"
  );
  const [nameEn, setNameEn] = useState(() => editingProduct?.name.en ?? "");
  const [nameDe, setNameDe] = useState(() => editingProduct?.name.de ?? "");
  const [colorEn, setColorEn] = useState(
    () => editingProduct?.colorName.en ?? "Workwear Indigo"
  );
  const [colorDe, setColorDe] = useState(
    () => editingProduct?.colorName.de ?? "Workwear-Indigo"
  );
  const [matEn, setMatEn] = useState(
    () => editingProduct?.materialShort.en ?? "Organic Cotton"
  );
  const [matDe, setMatDe] = useState(
    () => editingProduct?.materialShort.de ?? "Bio-Baumwolle"
  );
  const [descEn, setDescEn] = useState(
    () =>
      editingProduct?.description.en ??
      "Limited studio prototype milled in Europe with structured architectural proportions and dense dry-hand finish."
  );
  const [descDe, setDescDe] = useState(
    () =>
      editingProduct?.description.de ??
      "Limitierter Studio-Entwurf aus europäischer Fertigung mit klarer architektonischer Proportion und griffigem Finish."
  );
  const [image, setImage] = useState(
    () => editingProduct?.image ?? STUDIO_IMAGE_PRESETS[0].path
  );
  const [stockMap, setStockMap] = useState<Partial<Record<SizeKey, number>>>(
    () =>
      editingProduct
        ? { ...editingProduct.stockBySize }
        : { XS: 2, S: 4, M: 6, L: 4, XL: 2, OS: 5 }
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const activeSizes: SizeKey[] =
    category === "Accessories" || fit === "One Size" ? ["OS"] : APPAREL_SIZES;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const safeNameEn = nameEn.trim() || "Studio Prototype Garment";
    const safeNameDe = nameDe.trim() || safeNameEn;
    const safePrice = Math.max(1, Number(price) || 95);
    const safeGsm = Math.max(80, Math.round(Number(gsm) || 280));
    const id = editingProduct?.id ?? buildProductId(safeNameEn);

    const cleanStock: Partial<Record<SizeKey, number>> = {};
    for (const sz of activeSizes) {
      cleanStock[sz] = Math.max(0, Math.floor(Number(stockMap[sz] ?? 4)));
    }

    const nextProduct: Product = {
      id,
      sku: sku.trim().toUpperCase() || "SW-NEW-01",
      name: { en: safeNameEn, de: safeNameDe },
      category,
      price: Math.round(safePrice * 100) / 100,
      gsm: safeGsm,
      gsmLabel: `${safeGsm} GSM`,
      material: {
        en:
          editingProduct?.material.en ??
          `100% ${matEn.trim() || "Organic Cotton"}`,
        de:
          editingProduct?.material.de ??
          `100 % ${matDe.trim() || "Bio-Baumwolle"}`,
      },
      materialShort: {
        en: matEn.trim() || "Organic Cotton",
        de: matDe.trim() || "Bio-Baumwolle",
      },
      fit,
      colorName: {
        en: colorEn.trim() || "Studio Neutral",
        de: colorDe.trim() || "Studio-Neutral",
      },
      colorHex: colorHex.trim() || "#1D4E89",
      image: image.trim() || STUDIO_IMAGE_PRESETS[0].path,
      description: {
        en: descEn.trim() || "Independent studio archive garment.",
        de: descDe.trim() || "Entwurf aus dem Independent Studio-Archiv.",
      },
      care: editingProduct?.care ?? {
        en: [
          "Machine wash cold at 30 °C inside out",
          "Dry flat; do not tumble dry",
        ],
        de: [
          "Schonwäsche bei 30 °C auf links",
          "Liegend trocknen; nicht trocknergeeignet",
        ],
      },
      origin: editingProduct?.origin ?? {
        en: "Crafted in European partner atelier (Demo)",
        de: "Gefertigt im europäischen Partneratelier (Demo)",
      },
      sizes: activeSizes,
      stockBySize: cleanStock,
      featured: editingProduct?.featured ?? false,
      isNew: editingProduct?.isNew ?? true,
      createdAt: editingProduct?.createdAt ?? new Date().toISOString(),
    };

    onSave(nextProduct);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? t.modalEditTitle : t.modalCreateTitle}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto border border-[#111111] bg-[#FFFFFF]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D8D8D2] bg-[#F7F7F5] px-6 py-4">
          <h2 className="font-display text-xl font-medium tracking-tight">
            {editingProduct ? t.modalEditTitle : t.modalCreateTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="flex h-8 w-8 items-center justify-center border border-[#D8D8D2] bg-[#FFFFFF] hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Row 1: Core Identifiers */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldSku}
              </label>
              <input
                required
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] px-3 py-2 font-mono-tech text-xs uppercase focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldCategory}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="mt-1 w-full border border-[#D8D8D2] bg-[#FFFFFF] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat][locale]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldFit}
              </label>
              <select
                value={fit}
                onChange={(e) => setFit(e.target.value as FitType)}
                className="mt-1 w-full border border-[#D8D8D2] bg-[#FFFFFF] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              >
                {FITS.map((f) => (
                  <option key={f} value={f}>
                    {FIT_LABELS[f][locale]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                  {t.fieldPrice}
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  step="0.5"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1 w-full border border-[#D8D8D2] px-2.5 py-2 font-mono-tech text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                  GSM
                </label>
                <input
                  required
                  type="number"
                  min={80}
                  max={800}
                  value={gsm}
                  onChange={(e) => setGsm(e.target.value)}
                  className="mt-1 w-full border border-[#D8D8D2] px-2.5 py-2 font-mono-tech text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Localized Titles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldNameEn}
              </label>
              <input
                required
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Heavy Brushed Wool Overshirt"
                className="mt-1 w-full border border-[#D8D8D2] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldNameDe}
              </label>
              <input
                required
                type="text"
                value={nameDe}
                onChange={(e) => setNameDe(e.target.value)}
                placeholder="z.B. Schweres Woll-Overshirt"
                className="mt-1 w-full border border-[#D8D8D2] px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          {/* Row 3: Color + Material */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldColorHex}
              </label>
              <div className="mt-1 flex items-center gap-1.5 border border-[#D8D8D2] px-2 py-1">
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                <input
                  type="text"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="w-full font-mono-tech text-xs focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldColorEn}
              </label>
              <input
                type="text"
                value={colorEn}
                onChange={(e) => setColorEn(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] px-2.5 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldColorDe}
              </label>
              <input
                type="text"
                value={colorDe}
                onChange={(e) => setColorDe(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] px-2.5 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldMatEn}
              </label>
              <input
                type="text"
                value={matEn}
                onChange={(e) => setMatEn(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] px-2.5 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldMatDe}
              </label>
              <input
                type="text"
                value={matDe}
                onChange={(e) => setMatDe(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] px-2.5 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          {/* Row 4: Descriptions */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldDescEn}
              </label>
              <textarea
                rows={2}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] p-2.5 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldDescDe}
              </label>
              <textarea
                rows={2}
                value={descDe}
                onChange={(e) => setDescDe(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] p-2.5 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          {/* Row 5: Per-Size Stock */}
          <div className="border border-[#D8D8D2] bg-[#F7F7F5] p-3.5">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
              {t.fieldSizeStock}
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {activeSizes.map((sz) => (
                <div
                  key={sz}
                  className="border border-[#D8D8D2] bg-[#FFFFFF] p-2"
                >
                  <div className="font-mono-tech text-[10px] font-semibold text-[#5A5A56]">
                    {sz}
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={stockMap[sz] ?? 0}
                    onChange={(e) =>
                      setStockMap((prev) => ({
                        ...prev,
                        [sz]: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="mt-1 w-full border-t border-[#ECECE8] pt-1 font-mono-tech text-sm font-medium text-[#111111] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Row 6: Built-In Studio Image Preset Selector + URL */}
          <div>
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
              {t.fieldImagePreset}
            </div>
            <div className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-10">
              {STUDIO_IMAGE_PRESETS.map((preset) => {
                const selected = image === preset.path;
                return (
                  <button
                    key={preset.path}
                    type="button"
                    title={preset.label}
                    onClick={() => setImage(preset.path)}
                    className={`relative aspect-[3/4] overflow-hidden border bg-[#EFECE6] transition-all ${
                      selected
                        ? "border-[#1D4E89] ring-2 ring-[#1D4E89]"
                        : "border-[#D8D8D2] opacity-80 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={preset.path}
                      alt={preset.label}
                      width={90}
                      height={120}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#5A5A56]">
                {t.fieldImageUrl}
              </label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="mt-1 w-full border border-[#D8D8D2] px-3 py-2 font-mono-tech text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-[#D8D8D2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="border border-[#D8D8D2] bg-[#FFFFFF] px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#111111] hover:border-[#111111]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="border border-[#111111] bg-[#111111] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#FFFFFF] hover:border-[#1D4E89] hover:bg-[#1D4E89]"
            >
              {t.saveChanges}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
