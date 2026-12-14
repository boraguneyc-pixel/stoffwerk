export type Locale = "en" | "de";

export type Category =
  | "Outerwear"
  | "Tops"
  | "Knitwear"
  | "Trousers"
  | "Accessories";

export type SizeKey = "XS" | "S" | "M" | "L" | "XL" | "OS";

export type FitType = "Boxy" | "Relaxed" | "Tailored" | "One Size";

export type PaymentMethodId =
  | "paypal"
  | "wero"
  | "sepa"
  | "klarna"
  | "card_wallet"
  | "click_collect";

export interface LocalizedText {
  en: string;
  de: string;
}

export interface Product {
  id: string;
  sku: string;
  name: LocalizedText;
  category: Category;
  price: number;
  gsm: number;
  gsmLabel?: string; // e.g. "280 GSM" or "475 GSM · 14 oz"
  material: LocalizedText;
  materialShort: LocalizedText;
  fit: FitType;
  colorName: LocalizedText;
  colorHex: string;
  image: string;
  description: LocalizedText;
  care: {
    en: string[];
    de: string[];
  };
  origin: LocalizedText;
  sizes: SizeKey[];
  stockBySize: Partial<Record<SizeKey, number>>;
  featured: boolean;
  isNew: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  size: SizeKey;
  quantity: number;
}

export interface DemoOrderItem {
  productId: string;
  sku: string;
  name: LocalizedText;
  size: SizeKey;
  colorName: LocalizedText;
  colorHex: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface DemoOrder {
  id: string; // e.g. SW-DEMO-4821
  createdAt: string;
  customerName: string;
  customerCity: string;
  items: DemoOrderItem[];
  subtotal: number;
  promoCode: string | null;
  discountAmount: number;
  shippingCost: number;
  total: number;
  paymentMethod: PaymentMethodId;
  locale: Locale;
}

export interface ShopState {
  products: Product[];
  cart: CartItem[];
  favorites: string[];
  orders: DemoOrder[];
  locale: Locale;
}
