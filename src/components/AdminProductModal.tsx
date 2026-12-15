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

  const inputCls =
    "mt-1 w-full border border-[#27272A] bg-[#18181B] px-3 py-2 text-xs text-[#F5F5F3] placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? t.modalEditTitle : t.modalCreateTitle}
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-[600px] flex-col border-l border-[#27272A] bg-[#121214] text-[#F5F5F3] shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-[#0A0A0B] px-6 py-4">
          <div>
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#3B82F6]">
              {editingProduct ? editingProduct.sku : "NEW ARCHIVE SKU"}
            </div>
            <h2 className="mt-0.5 font-display text-lg font-semibold uppercase tracking-tight text-[#F5F5F3]">
              {editingProduct ? t.modalEditTitle : t.modalCreateTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="flex h-8 w-8 items-center justify-center border border-[#27272A] bg-[#18181B] text-[#F5F5F3] transition-colors hover:border-[#52525B] hover:bg-[#27272A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="sw-admin-product-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto p-6"
        >
          {/* Row 1: Core Identifiers */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldSku}
              </label>
              <input
                required
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className={`${inputCls} font-mono-tech uppercase`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                  {t.fieldPrice}
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  step="0.5"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={`${inputCls} font-mono-tech`}
                />
              </div>
              <div>
                <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                  GSM
                </label>
                <input
                  required
                  type="number"
                  min={80}
                  max={800}
                  value={gsm}
                  onChange={(e) => setGsm(e.target.value)}
                  className={`${inputCls} font-mono-tech`}
                />
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldCategory}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className={inputCls}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat][locale]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldFit}
              </label>
              <select
                value={fit}
                onChange={(e) => setFit(e.target.value as FitType)}
                className={inputCls}
              >
                {FITS.map((f) => (
                  <option key={f} value={f}>
                    {FIT_LABELS[f][locale]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Localized Titles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldNameEn}
              </label>
              <input
                required
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Heavy Brushed Wool Overshirt"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldNameDe}
              </label>
              <input
                required
                type="text"
                value={nameDe}
                onChange={(e) => setNameDe(e.target.value)}
                placeholder="z.B. Schweres Woll-Overshirt"
                className={inputCls}
              />
            </div>
          </div>

          {/* Row 3: Color + Material */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldColorHex}
              </label>
              <div className="mt-1 flex items-center gap-2 border border-[#27272A] bg-[#18181B] px-2 py-1 focus-within:border-[#3B82F6]">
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
                  className="w-full bg-transparent font-mono-tech text-xs text-[#F5F5F3] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldColorEn}
              </label>
              <input
                type="text"
                value={colorEn}
                onChange={(e) => setColorEn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldColorDe}
              </label>
              <input
                type="text"
                value={colorDe}
                onChange={(e) => setColorDe(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldMatEn}
              </label>
              <input
                type="text"
                value={matEn}
                onChange={(e) => setMatEn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldMatDe}
              </label>
              <input
                type="text"
                value={matDe}
                onChange={(e) => setMatDe(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Row 4: Descriptions */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldDescEn}
              </label>
              <textarea
                rows={3}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldDescDe}
              </label>
              <textarea
                rows={3}
                value={descDe}
                onChange={(e) => setDescDe(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {/* Row 5: Per-Size Stock */}
          <div className="border border-[#27272A] bg-[#0A0A0B] p-4">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
              {t.fieldSizeStock}
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {activeSizes.map((sz) => (
                <div
                  key={sz}
                  className="border border-[#27272A] bg-[#18181B] p-2"
                >
                  <div className="font-mono-tech text-[10px] font-semibold text-[#71717A]">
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
                    className="mt-1 w-full border-t border-[#27272A] bg-transparent pt-1 font-mono-tech text-sm font-medium text-[#F5F5F3] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Row 6: Built-In Studio Image Preset Selector + URL */}
          <div>
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
              {t.fieldImagePreset}
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2">
              {STUDIO_IMAGE_PRESETS.map((preset) => {
                const selected = image === preset.path;
                return (
                  <button
                    key={preset.path}
                    type="button"
                    title={preset.label}
                    onClick={() => setImage(preset.path)}
                    className={`relative aspect-[3/4] overflow-hidden bg-[#EFECE6] transition-all ${
                      selected
                        ? "ring-2 ring-[#3B82F6] ring-offset-2 ring-offset-[#121214]"
                        : "opacity-75 ring-1 ring-white/15 hover:opacity-100"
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
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                {t.fieldImageUrl}
              </label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className={`${inputCls} font-mono-tech`}
              />
            </div>
          </div>
        </form>

        {/* Sticky Drawer Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#27272A] bg-[#0A0A0B] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="border border-[#27272A] bg-[#18181B] px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#F5F5F3] transition-colors hover:border-[#52525B]"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            form="sw-admin-product-form"
            className="bg-[#F5F5F3] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
          >
            {t.saveChanges}
          </button>
        </div>
      </aside>
    </div>
  );
}
