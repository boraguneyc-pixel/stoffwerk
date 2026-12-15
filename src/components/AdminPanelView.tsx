"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  Edit3,
  Package,
  Plus,
  ReceiptText,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  COPY,
  PAYMENT_METHODS,
  formatCurrency,
  formatDateTime,
} from "@/lib/i18n";
import {
  deleteProduct,
  exportStoreSnapshotJson,
  getSizeStock,
  getTotalProductStock,
  resetDemoData,
  updateProductPrice,
  updateProductSizeStock,
  upsertProduct,
  useShopStore,
} from "@/lib/store";
import type { Product } from "@/types/shop";
import { AdminProductModal } from "./AdminProductModal";

export function AdminPanelView() {
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "orders" ? "orders" : "inventory";

  const { products, orders, locale } = useShopStore();
  const t = COPY[locale].admin;

  const [activeTab, setActiveTab] = useState<"inventory" | "orders">(
    initialTab
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // KPI Metrics
  const kpis = useMemo(() => {
    let totalUnits = 0;
    let soldOutSizes = 0;
    let lowStockSizes = 0;
    let totalValuation = 0;

    for (const p of products) {
      const pUnits = getTotalProductStock(p);
      totalUnits += pUnits;
      totalValuation += p.price * pUnits;

      for (const sz of p.sizes) {
        const s = getSizeStock(p, sz);
        if (s === 0) soldOutSizes += 1;
        else if (s <= 2) lowStockSizes += 1;
      }
    }

    return {
      skuCount: products.length,
      totalUnits,
      soldOutSizes,
      lowStockSizes,
      totalValuation,
    };
  }, [products]);

  function handleExportJson() {
    const json = exportStoreSnapshotJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "stoffwerk-demo-state.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleResetDemo() {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetDemoData();
    setConfirmReset(false);
  }

  function handleDeleteClick(id: string) {
    if (confirmDeleteId === id) {
      deleteProduct(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      window.setTimeout(() => {
        setConfirmDeleteId((curr) => (curr === id ? null : curr));
      }, 4000);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      {/* Command Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-[#27272A] pb-6 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#60A5FA]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            <span>{t.eyebrow}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold uppercase tracking-[-0.02em] text-[#F5F5F3]">
            {t.title}
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[#A1A1AA]">{t.subtitle}</p>
        </div>

        {/* Utility Toolbar */}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-[#27272A] bg-[#121214] px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#F5F5F3] transition-colors hover:border-[#52525B] hover:bg-[#18181B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backToStore}</span>
          </Link>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap border border-[#27272A] bg-[#121214] px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#F5F5F3] transition-colors hover:border-[#52525B] hover:bg-[#18181B]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.exportJson}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap border px-3 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] transition-colors ${
              confirmReset
                ? "border-[#EF4444] bg-[#EF4444] text-[#F5F5F3]"
                : "border-[#27272A] bg-[#121214] text-[#A1A1AA] hover:border-[#EF4444]/70 hover:text-[#EF4444]"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{confirmReset ? t.resetConfirm : t.resetData}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setDrawerOpen(true);
            }}
            data-testid="admin-add-garment-btn"
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap bg-[#F5F5F3] px-3.5 font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* 4 Dark KPI Cards (#121214 surface on #0A0A0B) */}
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="border border-[#27272A] bg-[#121214] p-5 transition-colors hover:border-[#3F3F46]">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            {t.kpiProducts}
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#F5F5F3]">
            {kpis.skuCount}
          </div>
          <div className="mt-2 h-[2px] w-10 bg-[#27272A]" />
        </div>

        <div className="border border-[#27272A] bg-[#121214] p-5 transition-colors hover:border-[#3F3F46]">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            {t.kpiUnits}
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#F5F5F3]">
            {kpis.totalUnits}
          </div>
          <div className="mt-2 h-[2px] w-10 bg-[#3B82F6]/60" />
        </div>

        <div className="border border-[#EF4444]/35 bg-[#121214] p-5 transition-colors hover:border-[#EF4444]/60">
          <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#EF4444]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{t.kpiSoldOut}</span>
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#EF4444]">
            {kpis.soldOutSizes}
          </div>
          <div className="mt-1 font-mono-tech text-[10px] text-[#A1A1AA]">
            {t.kpiLowNote(kpis.lowStockSizes)}
          </div>
        </div>

        <div className="border border-[#27272A] bg-[#121214] p-5 transition-colors hover:border-[#3F3F46]">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            {t.kpiValuation}
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#60A5FA]">
            {formatCurrency(kpis.totalValuation, locale)}
          </div>
          <div className="mt-2 h-[2px] w-10 bg-[#3B82F6]" />
        </div>
      </section>

      {/* Console Tabs */}
      <div className="mt-8 flex items-center gap-1 border-b border-[#27272A]">
        <button
          type="button"
          onClick={() => setActiveTab("inventory")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 font-mono-tech text-xs uppercase tracking-[0.12em] transition-colors ${
            activeTab === "inventory"
              ? "border-[#3B82F6] text-[#F5F5F3]"
              : "border-transparent text-[#A1A1AA] hover:text-[#F5F5F3]"
          }`}
        >
          <Package className="h-3.5 w-3.5" />
          <span>
            {t.tabInventory} [{products.length}]
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 font-mono-tech text-xs uppercase tracking-[0.12em] transition-colors ${
            activeTab === "orders"
              ? "border-[#3B82F6] text-[#F5F5F3]"
              : "border-transparent text-[#A1A1AA] hover:text-[#F5F5F3]"
          }`}
        >
          <ReceiptText className="h-3.5 w-3.5" />
          <span>
            {t.tabOrders} [{orders.length}]
          </span>
        </button>
      </div>

      {/* DARK INVENTORY OPERATIONS TABLE */}
      {activeTab === "inventory" && (
        <div className="mt-4 overflow-x-auto border border-[#27272A] bg-[#121214]">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#27272A] bg-[#0A0A0B] font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                <th className="px-4 py-3.5 font-medium">{t.colGarment}</th>
                <th className="px-3 py-3.5 font-medium">{t.colCategory}</th>
                <th className="px-3 py-3.5 font-medium">{t.colPrice}</th>
                <th className="px-3 py-3.5 font-medium">{t.colSizes}</th>
                <th className="px-3 py-3.5 text-right font-medium">
                  {t.colTotal}
                </th>
                <th className="px-4 py-3.5 text-right font-medium">
                  {t.colActions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A] text-xs">
              {products.map((product) => {
                const totalUnits = getTotalProductStock(product);
                const stockBarPct = Math.min(
                  100,
                  Math.round((totalUnits / 24) * 100)
                );
                const confirming = confirmDeleteId === product.id;

                return (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-[#18181B]/70"
                  >
                    {/* Thumbnail + Title + SKU */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Image
                          src={product.image}
                          alt={product.name[locale]}
                          width={44}
                          height={56}
                          className="h-14 w-11 shrink-0 bg-[#EFECE6] object-cover ring-1 ring-white/15"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/product/${product.id}`}
                            className="text-sm font-medium text-[#F5F5F3] transition-colors hover:text-[#60A5FA]"
                          >
                            {product.name[locale]}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-tech text-[10px] text-[#A1A1AA]">
                            <span className="whitespace-nowrap text-[#F5F5F3]/80">
                              {product.sku}
                            </span>
                            <span className="text-[#52525B]">·</span>
                            <span className="whitespace-nowrap">
                              {product.gsmLabel ?? `${product.gsm} GSM`}
                            </span>
                            <span className="text-[#52525B]">·</span>
                            <span className="inline-flex items-center gap-1 whitespace-nowrap">
                              <span
                                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/25"
                                style={{ backgroundColor: product.colorHex }}
                              />
                              {product.colorName[locale]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category Pill */}
                    <td className="px-3 py-3.5">
                      <span className="inline-block border border-[#27272A] bg-[#18181B] px-2 py-0.5 font-mono-tech text-[10.5px] text-[#A1A1AA]">
                        {CATEGORY_LABELS[product.category][locale]}
                      </span>
                    </td>

                    {/* Inline Price Input */}
                    <td className="px-3 py-3.5">
                      <div className="inline-flex items-center border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 focus-within:border-[#3B82F6]">
                        <span className="mr-1 font-mono-tech text-xs text-[#71717A]">
                          €
                        </span>
                        <input
                          type="number"
                          min={0}
                          step="1"
                          aria-label={`${product.sku} price`}
                          value={product.price}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (Number.isFinite(val) && val >= 0) {
                              updateProductPrice(product.id, val);
                            }
                          }}
                          className="w-16 bg-transparent font-mono-tech text-xs font-medium text-[#F5F5F3] focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* Per-Size Stock Chips */}
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {product.sizes.map((sz) => {
                          const qty = getSizeStock(product, sz);
                          const isZero = qty === 0;
                          const isLow = qty > 0 && qty <= 2;

                          return (
                            <div
                              key={sz}
                              className={`flex items-center border transition-colors ${
                                isZero
                                  ? "border-[#EF4444]/75 bg-[#EF4444]/12"
                                  : isLow
                                    ? "border-[#3B82F6]/50 bg-[#3B82F6]/10"
                                    : "border-[#27272A] bg-[#18181B]"
                              }`}
                            >
                              <span
                                className={`border-r px-1.5 py-1 font-mono-tech text-[10px] font-semibold ${
                                  isZero
                                    ? "border-[#EF4444]/40 text-[#FCA5A5]"
                                    : isLow
                                      ? "border-[#3B82F6]/30 text-[#93C5FD]"
                                      : "border-[#27272A] text-[#A1A1AA]"
                                }`}
                              >
                                {sz}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductSizeStock(
                                    product.id,
                                    sz,
                                    qty - 1
                                  )
                                }
                                aria-label={`Decrease ${product.sku} ${sz}`}
                                className="px-1.5 py-1 font-mono-tech text-xs text-[#A1A1AA] hover:bg-white/10 hover:text-[#F5F5F3]"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={999}
                                aria-label={`${product.sku} ${sz} stock`}
                                value={qty}
                                onChange={(e) =>
                                  updateProductSizeStock(
                                    product.id,
                                    sz,
                                    Number(e.target.value)
                                  )
                                }
                                className={`w-8 bg-transparent text-center font-mono-tech text-xs font-medium focus:outline-none ${
                                  isZero ? "text-[#EF4444]" : "text-[#F5F5F3]"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductSizeStock(
                                    product.id,
                                    sz,
                                    qty + 1
                                  )
                                }
                                aria-label={`Increase ${product.sku} ${sz}`}
                                className="px-1.5 py-1 font-mono-tech text-xs text-[#A1A1AA] hover:bg-white/10 hover:text-[#F5F5F3]"
                              >
                                +
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </td>

                    {/* Total Units + Visual Stock Bar */}
                    <td className="px-3 py-3.5 text-right">
                      <div className="inline-flex flex-col items-end">
                        <span
                          className={`font-mono-tech text-xs font-semibold ${
                            totalUnits === 0
                              ? "text-[#EF4444]"
                              : totalUnits <= 5
                                ? "text-[#FCA5A5]"
                                : "text-[#F5F5F3]"
                          }`}
                        >
                          {totalUnits}
                        </span>
                        <div className="mt-1.5 h-1.5 w-16 overflow-hidden bg-[#27272A]">
                          <div
                            className={`h-full transition-all duration-300 ${
                              totalUnits === 0 || totalUnits <= 5
                                ? "bg-[#EF4444]"
                                : "bg-[#3B82F6]"
                            }`}
                            style={{ width: `${Math.max(4, stockBarPct)}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Row Actions: Edit (Opens Slide-Over Drawer) + 2-Click Delete */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setDrawerOpen(true);
                          }}
                          className="inline-flex h-8 items-center gap-1 border border-[#27272A] bg-[#18181B] px-2.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F5F5F3] transition-colors hover:border-[#52525B] hover:bg-[#27272A]"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>{t.edit}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteClick(product.id)}
                          className={`inline-flex h-8 items-center gap-1 border px-2.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] transition-colors ${
                            confirming
                              ? "border-[#EF4444] bg-[#EF4444] text-[#F5F5F3]"
                              : "border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:border-[#EF4444]/70 hover:text-[#EF4444]"
                          }`}
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>
                            {confirming ? t.confirmDelete : t.delete}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* DARK DEMO ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="mt-6">
          {orders.length === 0 ? (
            <div className="border border-[#27272A] bg-[#121214] p-12 text-center">
              <h3 className="font-display text-lg font-semibold text-[#F5F5F3]">
                {t.ordersEmptyTitle}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#A1A1AA]">
                {t.ordersEmptyBody}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 bg-[#F5F5F3] px-4 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0B] hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
              >
                {t.backToStore}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {orders.map((order) => {
                const pm = PAYMENT_METHODS.find(
                  (m) => m.id === order.paymentMethod
                );
                return (
                  <article
                    key={order.id}
                    className="border border-[#27272A] bg-[#121214]"
                  >
                    {/* Order Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] bg-[#0A0A0B] px-5 py-3.5">
                      <div>
                        <div className="font-mono-tech text-base font-semibold text-[#F5F5F3]">
                          {order.id}
                        </div>
                        <div className="font-mono-tech text-[10px] text-[#71717A]">
                          {formatDateTime(order.createdAt, locale)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="border border-[#3B82F6]/40 bg-[#3B82F6]/12 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[#60A5FA]">
                          {t.orderSimulatedTag}
                        </span>
                        <span className="font-mono-tech text-base font-semibold text-[#F5F5F3]">
                          {formatCurrency(order.total, locale)}
                        </span>
                      </div>
                    </div>

                    {/* Metadata Cells */}
                    <div className="grid grid-cols-3 border-b border-[#27272A] bg-[#18181B]/40 text-xs">
                      <div className="border-r border-[#27272A] px-4 py-2.5">
                        <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                          {t.orderCustomer}
                        </div>
                        <div className="mt-0.5 truncate font-medium text-[#F5F5F3]">
                          {order.customerName} · {order.customerCity}
                        </div>
                      </div>
                      <div className="border-r border-[#27272A] px-4 py-2.5">
                        <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                          {t.orderPayment}
                        </div>
                        <div className="mt-0.5 truncate font-medium text-[#F5F5F3]">
                          {pm ? pm.title[locale] : order.paymentMethod}
                        </div>
                      </div>
                      <div className="px-4 py-2.5">
                        <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                          {t.orderPromo}
                        </div>
                        <div className="mt-0.5 font-mono-tech text-xs font-medium text-[#60A5FA]">
                          {order.promoCode
                            ? `${order.promoCode} (-${formatCurrency(order.discountAmount, locale)})`
                            : "—"}
                        </div>
                      </div>
                    </div>

                    {/* Line Items */}
                    <div className="divide-y divide-[#27272A] px-5 py-2">
                      {order.items.map((item) => (
                        <div
                          key={`${order.id}-${item.productId}-${item.size}`}
                          className="flex items-center justify-between gap-3 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <Image
                              src={item.image}
                              alt={item.name[locale]}
                              width={36}
                              height={48}
                              className="h-12 w-9 shrink-0 bg-[#EFECE6] object-cover ring-1 ring-white/15"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-[#F5F5F3]">
                                {item.name[locale]}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-[#A1A1AA]">
                                <span className="border border-[#27272A] bg-[#18181B] px-1.5 py-0.5 text-[#F5F5F3]">
                                  {item.size}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span
                                    className="inline-block h-2 w-2 rounded-full ring-1 ring-white/25"
                                    style={{ backgroundColor: item.colorHex }}
                                  />
                                  {item.colorName[locale]}
                                </span>
                                <span>×{item.quantity}</span>
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 font-mono-tech text-xs font-medium text-[#F5F5F3]">
                            {formatCurrency(
                              item.unitPrice * item.quantity,
                              locale
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SEPA Note if Applicable */}
                    {order.paymentMethod === "sepa" && (
                      <div className="border-t border-[#27272A] bg-[#0A0A0B] px-5 py-2.5 font-mono-tech text-[10px] text-[#60A5FA]">
                        {t.orderSepaNote}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Right Slide-Over Dark Editor Drawer */}
      {drawerOpen && (
        <AdminProductModal
          key={editingProduct?.id ?? "new"}
          editingProduct={editingProduct}
          onClose={() => setDrawerOpen(false)}
          onSave={(product) => upsertProduct(product)}
        />
      )}
    </div>
  );
}
