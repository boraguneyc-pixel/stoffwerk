"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  DEMO_PROMO_CODE,
  DEMO_PROMO_RATE,
  FICTIONAL_SEPA,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
} from "@/data/seed";
import {
  COPY,
  PAYMENT_METHODS,
  formatCurrency,
  formatDateTime,
} from "@/lib/i18n";
import {
  getSizeStock,
  placeDemoOrder,
  removeFromCart,
  updateCartQuantity,
  useShopStore,
} from "@/lib/store";
import type { DemoOrder, PaymentMethodId } from "@/types/shop";
import { DemoGiroCodeSvg } from "./DemoGiroCodeSvg";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { cart, products, locale } = useShopStore();
  const t = COPY[locale].cart;

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("paypal");
  const [customerName, setCustomerName] = useState("Alex Weber");
  const [customerCity, setCustomerCity] = useState("Berlin");
  const [receipt, setReceipt] = useState<DemoOrder | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const enrichedLines = useMemo(() => {
    return cart
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        if (!product) return null;
        const maxStock = getSizeStock(product, line.size);
        return {
          ...line,
          product,
          maxStock,
          lineTotal: product.price * line.quantity,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const subtotal = useMemo(
    () =>
      Number(
        enrichedLines
          .reduce((sum, item) => sum + item.lineTotal, 0)
          .toFixed(2)
      ),
    [enrichedLines]
  );

  const discountAmount = appliedPromo
    ? Number((subtotal * DEMO_PROMO_RATE).toFixed(2))
    : 0;

  const discountedSubtotal = Number((subtotal - discountAmount).toFixed(2));
  const isClickCollect = paymentMethod === "click_collect";
  const shippingCost =
    enrichedLines.length === 0 ||
    isClickCollect ||
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_COST;

  const total = Number((discountedSubtotal + shippingCost).toFixed(2));

  const remainingForFreeShipping = Math.max(
    0,
    Number((FREE_SHIPPING_THRESHOLD - discountedSubtotal).toFixed(2))
  );
  const shippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    const normalized = promoInput.trim().toUpperCase();
    if (normalized === DEMO_PROMO_CODE) {
      setAppliedPromo(DEMO_PROMO_CODE);
      setPromoError(false);
    } else {
      setPromoError(true);
    }
  }

  function handleCompleteOrder() {
    const order = placeDemoOrder({
      paymentMethod,
      promoCode: appliedPromo,
      customerName,
      customerCity,
    });
    if (order) {
      setReceipt(order);
      setAppliedPromo(null);
      setPromoInput("");
      setPromoError(false);
    }
  }

  function handleCloseAndResetReceipt() {
    setReceipt(null);
    onClose();
  }

  if (!open) return null;

  const paymentMetaForReceipt = receipt
    ? PAYMENT_METHODS.find((m) => m.id === receipt.paymentMethod)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={handleCloseAndResetReceipt}
    >
      <aside
        className="flex h-full w-full max-w-[500px] flex-col border-l border-[#27272A] bg-[#121214] text-[#F5F5F3] shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#27272A] bg-[#0A0A0B] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#3B82F6]" strokeWidth={1.75} />
            <h2 className="font-display text-lg font-semibold uppercase tracking-[0.04em] text-[#F5F5F3]">
              {receipt ? t.receiptTitle : t.title}
            </h2>
            {!receipt && (
              <span className="border border-[#3B82F6]/50 bg-[#3B82F6]/15 px-1.5 py-0.5 font-mono-tech text-[11px] font-medium text-[#60A5FA]">
                {enrichedLines.reduce((sum, l) => sum + l.quantity, 0)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleCloseAndResetReceipt}
            aria-label="Close bag"
            className="flex h-8 w-8 items-center justify-center border border-[#27272A] bg-[#18181B] text-[#F5F5F3] transition-colors hover:border-[#52525B] hover:bg-[#27272A]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* RECEIPT VIEW */}
        {receipt ? (
          <div className="flex-1 overflow-y-auto p-5">
            <div className="border border-[#3B82F6]/50 bg-[#0A0A0B] p-4">
              <div className="flex items-center gap-2 font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#60A5FA]">
                <Check className="h-4 w-4 text-[#3B82F6]" strokeWidth={2} />
                <span>{t.receiptBadge}</span>
              </div>
              <div className="mt-2 font-mono-tech text-2xl font-semibold tracking-tight text-[#F5F5F3]">
                {receipt.id}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                {t.receiptSubtitle}
              </p>
            </div>

            {/* Meta Grid */}
            <div className="mt-4 grid grid-cols-2 border border-[#27272A] bg-[#18181B]/60 font-mono-tech text-xs">
              <div className="border-b border-r border-[#27272A] p-3">
                <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                  {t.receiptRef}
                </div>
                <div className="mt-1 font-semibold text-[#F5F5F3]">
                  {receipt.id}
                </div>
              </div>
              <div className="border-b border-[#27272A] p-3">
                <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                  {t.receiptDate}
                </div>
                <div className="mt-1 text-[#F5F5F3]">
                  {formatDateTime(receipt.createdAt, locale)}
                </div>
              </div>
              <div className="border-r border-[#27272A] p-3">
                <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                  {t.customerNameLabel}
                </div>
                <div className="mt-1 font-sans text-xs text-[#F5F5F3]">
                  {receipt.customerName} · {receipt.customerCity}
                </div>
              </div>
              <div className="p-3">
                <div className="text-[9.5px] uppercase tracking-[0.12em] text-[#71717A]">
                  {t.receiptPayment}
                </div>
                <div className="mt-1 font-sans text-xs font-medium text-[#F5F5F3]">
                  {paymentMetaForReceipt?.title[locale]}
                </div>
              </div>
            </div>

            {/* Receipt Line Items */}
            <div className="mt-4 border border-[#27272A] bg-[#0A0A0B]">
              {receipt.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center justify-between gap-3 border-b border-[#27272A] px-3.5 py-2.5 last:border-b-0"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#F5F5F3]">
                      {item.name[locale]}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[11px] text-[#A1A1AA]">
                      <span>
                        {t.sizeLabel}: {item.size}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        {item.colorName[locale]}
                      </span>
                      <span>·</span>
                      <span>×{item.quantity}</span>
                    </div>
                  </div>
                  <div className="shrink-0 font-mono-tech text-xs font-medium text-[#F5F5F3]">
                    {formatCurrency(item.unitPrice * item.quantity, locale)}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="mt-4 space-y-1.5 border border-[#27272A] bg-[#18181B]/70 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">{t.subtotal}</span>
                <span className="font-mono-tech text-[#F5F5F3]">
                  {formatCurrency(receipt.subtotal, locale)}
                </span>
              </div>
              {receipt.discountAmount > 0 && (
                <div className="flex justify-between text-[#60A5FA]">
                  <span>
                    {t.discount} ({receipt.promoCode})
                  </span>
                  <span className="font-mono-tech">
                    -{formatCurrency(receipt.discountAmount, locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">{t.shipping}</span>
                <span className="font-mono-tech text-[#F5F5F3]">
                  {receipt.shippingCost === 0
                    ? t.shippingFree
                    : formatCurrency(receipt.shippingCost, locale)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#27272A] pt-2.5 text-sm font-semibold text-[#F5F5F3]">
                <span>{t.total}</span>
                <span className="font-mono-tech">
                  {formatCurrency(receipt.total, locale)}
                </span>
              </div>
            </div>

            {/* Compact SEPA GiroCode summary if SEPA selected */}
            {receipt.paymentMethod === "sepa" && (
              <div className="mt-4 border border-[#3B82F6]/60 bg-[#0A0A0B] p-4">
                <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#60A5FA]">
                  {t.sepaBoxTitle} · {t.simulatedBadge}
                </div>
                <div className="mt-3 flex items-start gap-3.5">
                  <DemoGiroCodeSvg compact label={t.sepaQrLabel} />
                  <div className="min-w-0 flex-1 space-y-1 font-mono-tech text-[11px]">
                    <div>
                      <span className="text-[#71717A]">{t.sepaRecipient}: </span>
                      <span className="text-[#F5F5F3]">
                        {FICTIONAL_SEPA.recipient}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#71717A]">{t.sepaIban}: </span>
                      <span className="font-semibold text-[#F5F5F3]">
                        {FICTIONAL_SEPA.iban}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#71717A]">{t.sepaReference}: </span>
                      <span className="font-semibold text-[#60A5FA]">
                        {receipt.id}
                      </span>
                    </div>
                    <div className="pt-1 font-sans text-[10px] text-[#A1A1AA]">
                      {t.sepaQrNotice}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Receipt Actions */}
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href="/admin?tab=orders"
                onClick={handleCloseAndResetReceipt}
                className="flex items-center justify-center gap-2 bg-[#F5F5F3] px-4 py-3 font-mono-tech text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
              >
                <span>{t.receiptViewAdmin}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleCloseAndResetReceipt}
                className="border border-[#27272A] bg-[#18181B] px-4 py-3 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#F5F5F3] transition-colors hover:border-[#52525B]"
              >
                {t.receiptContinue}
              </button>
            </div>
          </div>
        ) : enrichedLines.length === 0 ? (
          /* EMPTY BAG */
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center border border-[#27272A] bg-[#18181B]">
              <ShoppingBag
                className="h-5 w-5 text-[#71717A]"
                strokeWidth={1.5}
              />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-[#F5F5F3]">
              {t.emptyTitle}
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-[#A1A1AA]">
              {t.emptyBody}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 bg-[#F5F5F3] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
            >
              {t.continueBrowsing}
            </button>
          </div>
        ) : (
          /* ACTIVE BAG + SIMULATED CHECKOUT */
          <div className="flex-1 overflow-y-auto">
            {/* Free Shipping Progress Bar (Electric Cobalt) */}
            <div className="border-b border-[#27272A] bg-[#18181B] px-5 py-3.5">
              <div className="flex items-center gap-2 text-xs text-[#F5F5F3]">
                <Truck
                  className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]"
                  strokeWidth={1.75}
                />
                {isClickCollect ? (
                  <span className="font-medium text-[#60A5FA]">
                    {t.clickCollectFree}
                  </span>
                ) : remainingForFreeShipping === 0 ? (
                  <span className="font-medium text-[#60A5FA]">
                    {t.freeShippingUnlocked}
                  </span>
                ) : (
                  <span className="text-[#A1A1AA]">
                    {t.freeShippingRemaining(
                      formatCurrency(remainingForFreeShipping, locale)
                    )}
                  </span>
                )}
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-[#27272A]">
                <div
                  className="h-full bg-[#3B82F6] transition-all duration-300"
                  style={{
                    width: `${isClickCollect ? 100 : shippingProgress}%`,
                  }}
                />
              </div>
            </div>

            {/* Cart Line Items */}
            <div className="divide-y divide-[#27272A] border-b border-[#27272A]">
              {enrichedLines.map((line) => {
                const atLimit = line.quantity >= line.maxStock;
                return (
                  <div
                    key={`${line.productId}-${line.size}`}
                    className="flex gap-4 px-5 py-4"
                  >
                    <Link
                      href={`/product/${line.product.id}`}
                      onClick={onClose}
                      className="h-24 w-[72px] shrink-0 overflow-hidden bg-[#EFECE6] ring-1 ring-white/10"
                    >
                      <Image
                        src={line.product.image}
                        alt={line.product.name[locale]}
                        width={72}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${line.product.id}`}
                            onClick={onClose}
                            className="truncate text-sm font-medium text-[#F5F5F3] hover:text-[#60A5FA]"
                          >
                            {line.product.name[locale]}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(line.productId, line.size)
                            }
                            aria-label={t.remove}
                            className="text-[#71717A] transition-colors hover:text-[#EF4444]"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[#A1A1AA]">
                          <span className="border border-[#27272A] bg-[#18181B] px-1.5 py-0.5 text-[#F5F5F3]">
                            {t.sizeLabel}: {line.size}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
                              style={{ backgroundColor: line.product.colorHex }}
                            />
                            {line.product.colorName[locale]}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center border border-[#27272A] bg-[#18181B]">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(
                                  line.productId,
                                  line.size,
                                  line.quantity - 1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="flex h-7 w-7 items-center justify-center text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#F5F5F3]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center font-mono-tech text-xs text-[#F5F5F3]">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={atLimit}
                              onClick={() =>
                                updateCartQuantity(
                                  line.productId,
                                  line.size,
                                  line.quantity + 1
                                )
                              }
                              aria-label="Increase quantity"
                              className="flex h-7 w-7 items-center justify-center text-[#A1A1AA] hover:bg-[#27272A] hover:text-[#F5F5F3] disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          {atLimit && (
                            <span className="font-mono-tech text-[10px] text-[#EF4444]">
                              {t.stockLimitReached} ({line.maxStock})
                            </span>
                          )}
                        </div>

                        <div className="font-mono-tech text-sm font-medium text-[#F5F5F3]">
                          {formatCurrency(line.lineTotal, locale)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Promo Code Section */}
            <div className="border-b border-[#27272A] bg-[#0A0A0B]/70 px-5 py-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="sw-promo-input"
                  className="flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#A1A1AA]"
                >
                  <Tag className="h-3 w-3 text-[#3B82F6]" />
                  <span>{t.promoLabel}</span>
                </label>
                {appliedPromo && (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput("");
                    }}
                    className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#EF4444] underline"
                  >
                    {t.remove}
                  </button>
                )}
              </div>

              <form onSubmit={handleApplyPromo} className="mt-2 flex gap-2">
                <input
                  id="sw-promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    if (promoError) setPromoError(false);
                  }}
                  placeholder={t.promoPlaceholder}
                  className="flex-1 border border-[#27272A] bg-[#18181B] px-3 py-2 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#F5F5F3] placeholder:normal-case placeholder:text-[#71717A] focus:border-[#3B82F6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="border border-[#27272A] bg-[#F5F5F3] px-4 py-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0B] transition-colors hover:border-[#3B82F6] hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
                >
                  {t.promoApply}
                </button>
              </form>

              {appliedPromo && (
                <div className="mt-2 flex items-center gap-1.5 font-mono-tech text-[11px] text-[#60A5FA]">
                  <Check className="h-3.5 w-3.5 text-[#3B82F6]" />
                  <span>
                    {appliedPromo} — {t.promoApplied}
                  </span>
                </div>
              )}
              {promoError && (
                <div className="mt-2 font-mono-tech text-[11px] text-[#EF4444]">
                  {t.promoInvalid}
                </div>
              )}
            </div>

            {/* Simulated Germany Checkout */}
            <div className="px-5 py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#F5F5F3]">
                  {t.checkoutSectionTitle}
                </h3>
                <span className="inline-flex items-center gap-1 border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-2 py-0.5 font-mono-tech text-[10px] font-medium text-[#60A5FA]">
                  <ShieldCheck className="h-3 w-3 text-[#3B82F6]" />
                  {t.simulatedBadge}
                </span>
              </div>

              {/* Optional Demo Recipient Fields */}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="sw-demo-name"
                    className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#71717A]"
                  >
                    {t.customerNameLabel}
                  </label>
                  <input
                    id="sw-demo-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="mt-1 w-full border border-[#27272A] bg-[#18181B] px-2.5 py-2 text-xs text-[#F5F5F3] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sw-demo-city"
                    className="block font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#71717A]"
                  >
                    {t.customerCityLabel}
                  </label>
                  <input
                    id="sw-demo-city"
                    type="text"
                    value={customerCity}
                    onChange={(e) => setCustomerCity(e.target.value)}
                    className="mt-1 w-full border border-[#27272A] bg-[#18181B] px-2.5 py-2 text-xs text-[#F5F5F3] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>
              </div>

              {/* 6 Simulated German Payment Methods */}
              <div className="mt-4">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#71717A]">
                  {t.paymentMethodLabel}
                </div>
                <div className="mt-2 space-y-1.5">
                  {PAYMENT_METHODS.map((method) => {
                    const selected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`flex w-full items-start justify-between gap-3 border px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? "border-[#3B82F6] bg-[#3B82F6]/10"
                            : "border-[#27272A] bg-[#18181B]/70 hover:border-[#52525B]"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${
                              selected
                                ? "border-[#3B82F6] bg-[#3B82F6]"
                                : "border-[#52525B] bg-[#0A0A0B]"
                            }`}
                          >
                            {selected && (
                              <span className="h-1.5 w-1.5 bg-[#F5F5F3]" />
                            )}
                          </span>
                          <div>
                            <div className="text-xs font-medium text-[#F5F5F3]">
                              {method.title[locale]}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#A1A1AA]">
                              {method.note[locale]}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 border px-1.5 py-0.5 font-mono-tech text-[10px] ${
                            selected
                              ? "border-[#3B82F6] bg-[#3B82F6] text-[#F5F5F3]"
                              : "border-[#27272A] bg-[#0A0A0B] text-[#A1A1AA]"
                          }`}
                        >
                          {method.badge[locale]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SEPA Fictional IBAN + High-Contrast Non-Scannable Demo GiroCode */}
              {paymentMethod === "sepa" && (
                <div className="mt-3 border border-[#3B82F6]/60 bg-[#0A0A0B] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#60A5FA]">
                      {t.sepaBoxTitle}
                    </span>
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.08em] text-[#71717A]">
                      {t.sepaQrLabel}
                    </span>
                  </div>
                  <div className="mt-3 flex items-start gap-3.5">
                    <DemoGiroCodeSvg label={t.sepaQrLabel} />
                    <div className="min-w-0 flex-1 space-y-1.5 font-mono-tech text-[11px]">
                      <div>
                        <span className="text-[#71717A]">
                          {t.sepaRecipient}:{" "}
                        </span>
                        <span className="block text-[#F5F5F3]">
                          {FICTIONAL_SEPA.recipient}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#71717A]">{t.sepaIban}: </span>
                        <span className="block font-semibold text-[#F5F5F3]">
                          {FICTIONAL_SEPA.iban}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#71717A]">{t.sepaBic}: </span>
                        <span className="text-[#F5F5F3]">
                          {FICTIONAL_SEPA.bic}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#71717A]">
                          {t.sepaReference}:{" "}
                        </span>
                        <span className="font-semibold text-[#60A5FA]">
                          SW-DEMO-XXXX
                        </span>
                      </div>
                      <p className="pt-1 font-sans text-[10px] leading-snug text-[#A1A1AA]">
                        {t.sepaQrNotice}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Totals & Place Order CTA */}
              <div className="mt-5 space-y-1.5 border-t border-[#27272A] pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">{t.subtotal}</span>
                  <span className="font-mono-tech text-[#F5F5F3]">
                    {formatCurrency(subtotal, locale)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#60A5FA]">
                    <span>{t.discount}</span>
                    <span className="font-mono-tech">
                      -{formatCurrency(discountAmount, locale)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">{t.shipping}</span>
                  <span className="font-mono-tech text-[#F5F5F3]">
                    {shippingCost === 0
                      ? t.shippingFree
                      : formatCurrency(shippingCost, locale)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#27272A] pt-2.5 text-sm font-semibold text-[#F5F5F3]">
                  <span>{t.total}</span>
                  <span className="font-mono-tech">
                    {formatCurrency(total, locale)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCompleteOrder}
                className="mt-4 flex w-full items-center justify-center gap-2 bg-[#F5F5F3] px-4 py-3.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#3B82F6] hover:text-[#F5F5F3]"
              >
                <span>{t.placeOrder}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
