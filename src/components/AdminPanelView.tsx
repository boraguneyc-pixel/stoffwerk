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
  const [modalOpen, setModalOpen] = useState(false);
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
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#111111] pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#1D4E89]">
            <span className="inline-block h-2 w-2 bg-[#1D4E89]" />
            <span>{t.eyebrow}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#111111]">
            {t.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#5A5A56]">{t.subtitle}</p>
        </div>

        {/* Utility Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 border border-[#D8D8D2] bg-[#FFFFFF] px-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#111111] hover:border-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backToStore}</span>
          </Link>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-10 items-center gap-1.5 border border-[#D8D8D2] bg-[#FFFFFF] px-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#111111] hover:border-[#111111]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.exportJson}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className={`inline-flex h-10 items-center gap-1.5 border px-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] transition-colors ${
              confirmReset
                ? "border-[#B83B2A] bg-[#B83B2A] text-[#FFFFFF]"
                : "border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] hover:border-[#B83B2A] hover:text-[#B83B2A]"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{confirmReset ? t.resetConfirm : t.resetData}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="inline-flex h-10 items-center gap-1.5 border border-[#111111] bg-[#111111] px-4 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#FFFFFF] transition-colors hover:border-[#1D4E89] hover:bg-[#1D4E89]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* 4-Cell KPI Strip */}
      <section className="mt-6 grid grid-cols-2 border border-[#D8D8D2] bg-[#FFFFFF] lg:grid-cols-4">
        <div className="border-b border-r border-[#D8D8D2] p-5 lg:border-b-0">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
            {t.kpiProducts}
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#111111]">
            {kpis.skuCount}
          </div>
        </div>

        <div className="border-b border-[#D8D8D2] p-5 lg:border-b-0 lg:border-r">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
            {t.kpiUnits}
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#111111]">
            {kpis.totalUnits}
          </div>
        </div>

        <div className="border-r border-[#D8D8D2] p-5">
          <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#B83B2A]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{t.kpiSoldOut}</span>
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#B83B2A]">
            {kpis.soldOutSizes}
          </div>
          <div className="mt-1 font-mono-tech text-[10px] text-[#5A5A56]">
            {t.kpiLowNote(kpis.lowStockSizes)}
          </div>
        </div>

        <div className="p-5">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
            {t.kpiValuation}
          </div>
          <div className="mt-2 font-mono-tech text-3xl font-semibold text-[#1D4E89]">
            {formatCurrency(kpis.totalValuation, locale)}
          </div>
        </div>
      </section>

      {/* Tabs Switcher */}
      <div className="mt-8 flex border-b border-[#111111]">
        <button
          type="button"
          onClick={() => setActiveTab("inventory")}
          className={`inline-flex items-center gap-2 border-r border-t border-l border-[#111111] px-5 py-3 font-mono-tech text-xs uppercase tracking-[0.1em] transition-colors ${
            activeTab === "inventory"
              ? "bg-[#111111] text-[#FFFFFF]"
              : "bg-[#ECECE8] text-[#5A5A56] hover:bg-[#FFFFFF] hover:text-[#111111]"
          }`}
        >
          <Package className="h-3.5 w-3.5" />
          <span>
            {t.tabInventory} ({products.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 border-r border-t border-[#111111] px-5 py-3 font-mono-tech text-xs uppercase tracking-[0.1em] transition-colors ${
            activeTab === "orders"
              ? "bg-[#111111] text-[#FFFFFF]"
              : "bg-[#ECECE8] text-[#5A5A56] hover:bg-[#FFFFFF] hover:text-[#111111]"
          }`}
        >
          <ReceiptText className="h-3.5 w-3.5" />
          <span>
            {t.tabOrders} ({orders.length})
          </span>
        </button>
      </div>

      {/* INVENTORY TABLE */}
      {activeTab === "inventory" && (
        <div className="overflow-x-auto border-x border-b border-[#D8D8D2] bg-[#FFFFFF]">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#D8D8D2] bg-[#F7F7F5] font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
                <th className="px-4 py-3 font-medium">{t.colGarment}</th>
                <th className="px-3 py-3 font-medium">{t.colCategory}</th>
                <th className="px-3 py-3 font-medium">{t.colPrice}</th>
                <th className="px-3 py-3 font-medium">{t.colSizes}</th>
                <th className="px-3 py-3 text-right font-medium">{t.colTotal}</th>
                <th className="px-4 py-3 text-right font-medium">
                  {t.colActions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8D8D2] text-xs">
              {products.map((product) => {
                const totalUnits = getTotalProductStock(product);
                const confirming = confirmDeleteId === product.id;

                return (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-[#F7F7F5]/70"
                  >
                    {/* Thumbnail + Title + SKU */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Image
                          src={product.image}
                          alt={product.name[locale]}
                          width={44}
                          height={56}
                          className="h-14 w-11 shrink-0 border border-[#D8D8D2] bg-[#EFECE6] object-cover"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/product/${product.id}`}
                            className="font-display text-sm font-medium text-[#111111] hover:text-[#1D4E89]"
                          >
                            {product.name[locale]}
                          </Link>
                          <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] text-[#5A5A56]">
                            <span>{product.sku}</span>
                            <span>·</span>
                            <span>{product.gsmLabel ?? `${product.gsm} GSM`}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="inline-block h-2.5 w-2.5 border border-[#111111]/30"
                                style={{ backgroundColor: product.colorHex }}
                              />
                              {product.colorName[locale]}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-3 py-3.5 font-mono-tech text-[11px] text-[#5A5A56]">
                      {CATEGORY_LABELS[product.category][locale]}
                    </td>

                    {/* Inline Price Input */}
                    <td className="px-3 py-3.5">
                      <div className="inline-flex items-center border border-[#D8D8D2] bg-[#FFFFFF] px-2 py-1 focus-within:border-[#111111]">
                        <span className="mr-1 font-mono-tech text-xs text-[#5A5A56]">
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
                          className="w-16 bg-transparent font-mono-tech text-xs font-medium text-[#111111] focus:outline-none"
                        />
                      </div>
                    </td>

                    {/* Per-Size Stock Editors */}
                    <td className="px-3 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {product.sizes.map((sz) => {
                          const qty = getSizeStock(product, sz);
                          const isZero = qty === 0;
                          const isLow = qty > 0 && qty <= 2;

                          return (
                            <div
                              key={sz}
                              className={`flex items-center border ${
                                isZero
                                  ? "border-[#B83B2A] bg-[#B83B2A]/6"
                                  : isLow
                                    ? "border-[#1D4E89]/50 bg-[#F7F7F5]"
                                    : "border-[#D8D8D2] bg-[#FFFFFF]"
                              }`}
                            >
                              <span
                                className={`border-r px-1.5 py-1 font-mono-tech text-[10px] font-semibold ${
                                  isZero
                                    ? "border-[#B83B2A]/40 text-[#B83B2A]"
                                    : "border-[#D8D8D2] text-[#5A5A56]"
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
                                className="px-1.5 py-1 font-mono-tech text-xs text-[#5A5A56] hover:bg-[#ECECE8] hover:text-[#111111]"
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
                                className={`w-9 bg-transparent text-center font-mono-tech text-xs font-medium focus:outline-none ${
                                  isZero ? "text-[#B83B2A]" : "text-[#111111]"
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
                                className="px-1.5 py-1 font-mono-tech text-xs text-[#5A5A56] hover:bg-[#ECECE8] hover:text-[#111111]"
                              >
                                +
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </td>

                    {/* Total Units */}
                    <td className="px-3 py-3.5 text-right font-mono-tech text-xs font-semibold">
                      <span
                        className={
                          totalUnits === 0 ? "text-[#B83B2A]" : "text-[#111111]"
                        }
                      >
                        {totalUnits}
                      </span>
                    </td>

                    {/* Row Actions: Edit + 2-Click Delete */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setModalOpen(true);
                          }}
                          className="inline-flex h-8 items-center gap-1 border border-[#D8D8D2] bg-[#FFFFFF] px-2.5 font-mono-tech text-[10px] uppercase tracking-[0.06em] text-[#111111] hover:border-[#111111]"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>{t.edit}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteClick(product.id)}
                          className={`inline-flex h-8 items-center gap-1 border px-2.5 font-mono-tech text-[10px] uppercase tracking-[0.06em] transition-colors ${
                            confirming
                              ? "border-[#B83B2A] bg-[#B83B2A] text-[#FFFFFF]"
                              : "border-[#D8D8D2] bg-[#FFFFFF] text-[#5A5A56] hover:border-[#B83B2A] hover:text-[#B83B2A]"
                          }`}
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>{confirming ? t.confirmDelete : t.delete}</span>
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

      {/* DEMO ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="mt-6">
          {orders.length === 0 ? (
            <div className="border border-[#D8D8D2] bg-[#FFFFFF] p-12 text-center">
              <h3 className="font-display text-lg font-medium">
                {t.ordersEmptyTitle}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5A5A56]">
                {t.ordersEmptyBody}
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 border border-[#111111] bg-[#111111] px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#FFFFFF]"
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
                    className="border border-[#D8D8D2] bg-[#FFFFFF]"
                  >
                    {/* Order Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D8D2] bg-[#F7F7F5] px-5 py-3.5">
                      <div>
                        <div className="font-mono-tech text-base font-semibold text-[#111111]">
                          {order.id}
                        </div>
                        <div className="font-mono-tech text-[10px] text-[#5A5A56]">
                          {formatDateTime(order.createdAt, locale)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="border border-[#1D4E89]/40 bg-[#1D4E89]/10 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[#1D4E89]">
                          {t.orderSimulatedTag}
                        </span>
                        <span className="font-mono-tech text-base font-semibold text-[#111111]">
                          {formatCurrency(order.total, locale)}
                        </span>
                      </div>
                    </div>

                    {/* Metadata Cells */}
                    <div className="grid grid-cols-3 border-b border-[#D8D8D2] text-xs">
                      <div className="border-r border-[#D8D8D2] px-4 py-2.5">
                        <div className="font-mono-tech text-[9px] uppercase tracking-[0.1em] text-[#5A5A56]">
                          {t.orderCustomer}
                        </div>
                        <div className="mt-0.5 truncate font-medium">
                          {order.customerName} · {order.customerCity}
                        </div>
                      </div>
                      <div className="border-r border-[#D8D8D2] px-4 py-2.5">
                        <div className="font-mono-tech text-[9px] uppercase tracking-[0.1em] text-[#5A5A56]">
                          {t.orderPayment}
                        </div>
                        <div className="mt-0.5 truncate font-medium">
                          {pm ? pm.title[locale] : order.paymentMethod}
                        </div>
                      </div>
                      <div className="px-4 py-2.5">
                        <div className="font-mono-tech text-[9px] uppercase tracking-[0.1em] text-[#5A5A56]">
                          {t.orderPromo}
                        </div>
                        <div className="mt-0.5 font-mono-tech text-xs font-medium text-[#1D4E89]">
                          {order.promoCode
                            ? `${order.promoCode} (-${formatCurrency(order.discountAmount, locale)})`
                            : "—"}
                        </div>
                      </div>
                    </div>

                    {/* Line Items */}
                    <div className="divide-y divide-[#ECECE8] px-5 py-2">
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
                              className="h-12 w-9 shrink-0 border border-[#D8D8D2] bg-[#EFECE6] object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-[#111111]">
                                {item.name[locale]}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-[#5A5A56]">
                                <span className="border border-[#D8D8D2] bg-[#F7F7F5] px-1.5 py-0.5 text-[#111111]">
                                  {item.size}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <span
                                    className="inline-block h-2 w-2 border border-[#111111]/30"
                                    style={{ backgroundColor: item.colorHex }}
                                  />
                                  {item.colorName[locale]}
                                </span>
                                <span>×{item.quantity}</span>
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 font-mono-tech text-xs font-medium">
                            {formatCurrency(
                              item.unitPrice * item.quantity,
                              locale
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SEPA note if applicable */}
                    {order.paymentMethod === "sepa" && (
                      <div className="border-t border-[#D8D8D2] bg-[#F7F7F5] px-5 py-2 font-mono-tech text-[10px] text-[#1D4E89]">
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

      {/* Create / Edit Garment Modal */}
      {modalOpen && (
        <AdminProductModal
          key={editingProduct?.id ?? "new"}
          editingProduct={editingProduct}
          onClose={() => setModalOpen(false)}
          onSave={(product) => upsertProduct(product)}
        />
      )}
    </div>
  );
}
