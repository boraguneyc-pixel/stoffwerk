"use client";

import { useSyncExternalStore } from "react";
import {
  DEMO_PROMO_CODE,
  DEMO_PROMO_RATE,
  FREE_SHIPPING_THRESHOLD,
  SEED_ORDERS,
  SEED_PRODUCTS,
  STANDARD_SHIPPING_COST,
} from "@/data/seed";
import type {
  CartItem,
  DemoOrder,
  DemoOrderItem,
  Locale,
  PaymentMethodId,
  Product,
  ShopState,
  SizeKey,
} from "@/types/shop";

const STORAGE_KEY = "stoffwerk_demo_state_v1";

function createSeedState(): ShopState {
  return {
    products: SEED_PRODUCTS.map((p) => ({
      ...p,
      sizes: [...p.sizes],
      stockBySize: { ...p.stockBySize },
      care: { en: [...p.care.en], de: [...p.care.de] },
    })),
    cart: [],
    favorites: [],
    orders: SEED_ORDERS.map((o) => ({
      ...o,
      items: o.items.map((it) => ({ ...it })),
    })),
    locale: "en",
  };
}

const SERVER_SNAPSHOT: ShopState = createSeedState();

let clientState: ShopState | null = null;
const listeners = new Set<() => void>();
let storageListenerAttached = false;

function isValidState(raw: unknown): raw is ShopState {
  if (!raw || typeof raw !== "object") return false;
  const candidate = raw as Partial<ShopState>;
  return (
    Array.isArray(candidate.products) &&
    Array.isArray(candidate.cart) &&
    Array.isArray(candidate.favorites) &&
    Array.isArray(candidate.orders) &&
    (candidate.locale === "en" || candidate.locale === "de")
  );
}

function loadFromStorage(): ShopState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed: unknown = JSON.parse(raw);
    if (isValidState(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to clean seed state if localStorage is malformed or unavailable
  }
  return createSeedState();
}

function getClientSnapshot(): ShopState {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (clientState === null) {
    clientState = loadFromStorage();
  }
  return clientState;
}

function getServerSnapshot(): ShopState {
  return SERVER_SNAPSHOT;
}

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function commitState(next: ShopState) {
  clientState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }
  emitChange();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined" && !storageListenerAttached) {
    storageListenerAttached = true;
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) {
        clientState = loadFromStorage();
        emitChange();
      }
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useShopStore(): ShopState {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

/* ---------- Helper Calculations ---------- */

export function getSizeStock(product: Product, size: SizeKey): number {
  return Math.max(0, Number(product.stockBySize[size] ?? 0));
}

export function getTotalProductStock(product: Product): number {
  return product.sizes.reduce((sum, sz) => sum + getSizeStock(product, sz), 0);
}

export function getInStockSizes(product: Product): SizeKey[] {
  return product.sizes.filter((sz) => getSizeStock(product, sz) > 0);
}

export function getCartQtyForSize(
  cart: CartItem[],
  productId: string,
  size: SizeKey
): number {
  return (
    cart.find((c) => c.productId === productId && c.size === size)?.quantity ?? 0
  );
}

/* ---------- Store Mutations ---------- */

export function setLocale(locale: Locale): void {
  const current = getClientSnapshot();
  if (current.locale === locale) return;
  commitState({ ...current, locale });
}

export function toggleFavorite(productId: string): void {
  const current = getClientSnapshot();
  const exists = current.favorites.includes(productId);
  const favorites = exists
    ? current.favorites.filter((id) => id !== productId)
    : [...current.favorites, productId];
  commitState({ ...current, favorites });
}

export function addToCart(
  productId: string,
  size: SizeKey,
  qty = 1
): { ok: boolean; reason?: "out_of_stock" | "max_stock" } {
  const current = getClientSnapshot();
  const product = current.products.find((p) => p.id === productId);
  if (!product) return { ok: false, reason: "out_of_stock" };

  const available = getSizeStock(product, size);
  if (available <= 0) return { ok: false, reason: "out_of_stock" };

  const existingIndex = current.cart.findIndex(
    (item) => item.productId === productId && item.size === size
  );

  if (existingIndex >= 0) {
    const existing = current.cart[existingIndex];
    if (existing.quantity >= available) {
      return { ok: false, reason: "max_stock" };
    }
    const nextQty = Math.min(available, existing.quantity + qty);
    const nextCart = current.cart.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: nextQty } : item
    );
    commitState({ ...current, cart: nextCart });
    return { ok: true };
  }

  const nextCart: CartItem[] = [
    ...current.cart,
    { productId, size, quantity: Math.min(available, qty) },
  ];
  commitState({ ...current, cart: nextCart });
  return { ok: true };
}

export function updateCartQuantity(
  productId: string,
  size: SizeKey,
  nextQty: number
): void {
  const current = getClientSnapshot();
  const product = current.products.find((p) => p.id === productId);
  const available = product ? getSizeStock(product, size) : 0;

  if (nextQty <= 0 || available <= 0) {
    commitState({
      ...current,
      cart: current.cart.filter(
        (item) => !(item.productId === productId && item.size === size)
      ),
    });
    return;
  }

  const clamped = Math.min(available, nextQty);
  commitState({
    ...current,
    cart: current.cart.map((item) =>
      item.productId === productId && item.size === size
        ? { ...item, quantity: clamped }
        : item
    ),
  });
}

export function removeFromCart(productId: string, size: SizeKey): void {
  const current = getClientSnapshot();
  commitState({
    ...current,
    cart: current.cart.filter(
      (item) => !(item.productId === productId && item.size === size)
    ),
  });
}

function generateDemoOrderId(existingOrders: DemoOrder[]): string {
  const used = new Set(existingOrders.map((o) => o.id));
  for (let i = 0; i < 40; i++) {
    const code = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SW-DEMO-${code}`;
    if (!used.has(candidate)) return candidate;
  }
  return `SW-DEMO-${Date.now().toString().slice(-4)}`;
}

export function placeDemoOrder(params: {
  paymentMethod: PaymentMethodId;
  promoCode: string | null;
  customerName: string;
  customerCity: string;
}): DemoOrder | null {
  const current = getClientSnapshot();
  if (current.cart.length === 0) return null;

  const orderItems: DemoOrderItem[] = [];
  const nextProducts = current.products.map((p) => ({
    ...p,
    stockBySize: { ...p.stockBySize },
  }));

  for (const cartLine of current.cart) {
    const prod = nextProducts.find((p) => p.id === cartLine.productId);
    if (!prod) continue;
    const avail = getSizeStock(prod, cartLine.size);
    const qty = Math.min(avail, cartLine.quantity);
    if (qty <= 0) continue;

    prod.stockBySize[cartLine.size] = Math.max(0, avail - qty);
    orderItems.push({
      productId: prod.id,
      sku: prod.sku,
      name: { ...prod.name },
      size: cartLine.size,
      colorName: { ...prod.colorName },
      colorHex: prod.colorHex,
      unitPrice: prod.price,
      quantity: qty,
      image: prod.image,
    });
  }

  if (orderItems.length === 0) return null;

  const subtotal = Number(
    orderItems
      .reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      .toFixed(2)
  );
  const validPromo =
    params.promoCode &&
    params.promoCode.trim().toUpperCase() === DEMO_PROMO_CODE
      ? DEMO_PROMO_CODE
      : null;
  const discountAmount = validPromo
    ? Number((subtotal * DEMO_PROMO_RATE).toFixed(2))
    : 0;
  const discountedSubtotal = Number((subtotal - discountAmount).toFixed(2));
  const shippingCost =
    params.paymentMethod === "click_collect" ||
    discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_COST;
  const total = Number((discountedSubtotal + shippingCost).toFixed(2));

  const order: DemoOrder = {
    id: generateDemoOrderId(current.orders),
    createdAt: new Date().toISOString(),
    customerName: params.customerName.trim() || "Alex Weber (Demo)",
    customerCity: params.customerCity.trim() || "Berlin",
    items: orderItems,
    subtotal,
    promoCode: validPromo,
    discountAmount,
    shippingCost,
    total,
    paymentMethod: params.paymentMethod,
    locale: current.locale,
  };

  commitState({
    ...current,
    products: nextProducts,
    cart: [],
    orders: [order, ...current.orders],
  });

  return order;
}

/* ---------- Admin Mutations ---------- */

export function updateProductPrice(productId: string, price: number): void {
  if (!Number.isFinite(price) || price < 0) return;
  const rounded = Math.round(price * 100) / 100;
  const current = getClientSnapshot();
  commitState({
    ...current,
    products: current.products.map((p) =>
      p.id === productId ? { ...p, price: rounded } : p
    ),
  });
}

export function updateProductSizeStock(
  productId: string,
  size: SizeKey,
  stock: number
): void {
  const safeStock = Math.max(0, Math.floor(Number.isFinite(stock) ? stock : 0));
  const current = getClientSnapshot();

  const nextProducts = current.products.map((p) => {
    if (p.id !== productId) return p;
    return {
      ...p,
      stockBySize: {
        ...p.stockBySize,
        [size]: safeStock,
      },
    };
  });

  // Also clamp cart lines if stock dropped below current cart quantity
  const nextCart = current.cart
    .map((line) => {
      if (line.productId === productId && line.size === size) {
        return { ...line, quantity: Math.min(line.quantity, safeStock) };
      }
      return line;
    })
    .filter((line) => line.quantity > 0);

  commitState({
    ...current,
    products: nextProducts,
    cart: nextCart,
  });
}

export function upsertProduct(product: Product): void {
  const current = getClientSnapshot();
  const exists = current.products.some((p) => p.id === product.id);
  const nextProducts = exists
    ? current.products.map((p) => (p.id === product.id ? product : p))
    : [product, ...current.products];

  commitState({
    ...current,
    products: nextProducts,
  });
}

export function deleteProduct(productId: string): void {
  const current = getClientSnapshot();
  commitState({
    ...current,
    products: current.products.filter((p) => p.id !== productId),
    cart: current.cart.filter((item) => item.productId !== productId),
    favorites: current.favorites.filter((id) => id !== productId),
  });
}

export function resetDemoData(): void {
  const current = getClientSnapshot();
  const fresh = createSeedState();
  fresh.locale = current.locale;
  commitState(fresh);
}

export function exportStoreSnapshotJson(): string {
  const current = getClientSnapshot();
  return JSON.stringify(
    {
      brand: "STOFFWERK (Personal Demo / Portfolio Project)",
      exportedAt: new Date().toISOString(),
      ...current,
    },
    null,
    2
  );
}
