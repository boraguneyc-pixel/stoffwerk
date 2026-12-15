"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, SlidersHorizontal } from "lucide-react";
import { COPY } from "@/lib/i18n";
import { setLocale, useShopStore } from "@/lib/store";
import { CartDrawer } from "./CartDrawer";
import { ProductQuickViewModal } from "./ProductQuickViewModal";
import { SizeGuideModal } from "./SizeGuideModal";

interface ShopUIContextValue {
  openCart: () => void;
  closeCart: () => void;
  openQuickView: (productId: string) => void;
  openSizeGuide: (tab?: "tops" | "trousers" | "accessories") => void;
}

const ShopUIContext = createContext<ShopUIContextValue | null>(null);

export function useShopUI(): ShopUIContextValue {
  const ctx = useContext(ShopUIContext);
  if (!ctx) {
    throw new Error("useShopUI must be used inside ShopShell");
  }
  return ctx;
}

export function ShopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, cart, favorites } = useShopStore();
  const t = COPY[locale];

  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewId, setQuickViewId] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [sizeGuideTab, setSizeGuideTab] = useState<
    "tops" | "trousers" | "accessories"
  >("tops");

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const openQuickView = useCallback((id: string) => setQuickViewId(id), []);
  const openSizeGuide = useCallback(
    (tab: "tops" | "trousers" | "accessories" = "tops") => {
      setSizeGuideTab(tab);
      setSizeGuideOpen(true);
    },
    []
  );

  const bagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const contextValue = useMemo<ShopUIContextValue>(
    () => ({ openCart, closeCart, openQuickView, openSizeGuide }),
    [openCart, closeCart, openQuickView, openSizeGuide]
  );

  const isHome = pathname === "/";
  const lookbookLabel = "LOOKBOOK";
  const adminShortLabel = locale === "de" ? "ADMIN" : "ADMIN";

  return (
    <ShopUIContext.Provider value={contextValue}>
      <div className="flex min-h-screen flex-col bg-[#0A0A0B] text-[#F5F5F3]">
        {/* Fixed Overlaid Header: Slim Transparency Micro-Bar + Translucent Dark Glass Nav */}
        <div className="fixed inset-x-0 top-0 z-30">
          {/* Refined Top Transparency Micro-Bar */}
          <div className="border-b border-white/[0.06] bg-[#0A0A0B]/92 px-2.5 py-1 text-center backdrop-blur-md">
            <p className="mx-auto flex max-w-[1440px] items-center justify-center gap-2 font-mono-tech text-[8.5px] leading-[1.35] tracking-[0.05em] text-[#A1A1AA] sm:text-[10px]">
              <span
                className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6] sm:inline-block"
                aria-hidden="true"
              />
              <span>{t.transparencyBanner}</span>
            </p>
          </div>

          {/* Minimal Transparent Dark Glass Navigation Bar */}
          <header className="border-b border-white/10 bg-[#0A0A0B]/70 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-10">
              {/* Left: Brand Wordmark */}
              <Link
                href="/"
                className="flex shrink-0 items-baseline gap-2 transition-opacity hover:opacity-85"
              >
                <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-[#F5F5F3] sm:text-base">
                  STOFFWERK
                </span>
                <span className="hidden font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#A1A1AA] xl:inline">
                  / 01
                </span>
              </Link>

              {/* Center: Editorial Index Navigation */}
              <nav
                aria-label="Primary navigation"
                className="hidden items-center gap-3 md:flex lg:gap-4"
              >
                <Link
                  href="/#archive"
                  className={`font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    isHome
                      ? "text-[#F5F5F3]"
                      : "text-[#A1A1AA] hover:text-[#F5F5F3]"
                  }`}
                >
                  {t.nav.catalog}
                </Link>
                <span className="select-none text-white/20" aria-hidden="true">
                  ·
                </span>
                <Link
                  href="/#lookbook"
                  className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] transition-colors hover:text-[#F5F5F3]"
                >
                  {lookbookLabel}
                </Link>
                <span className="select-none text-white/20" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => openSizeGuide("tops")}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA] transition-colors hover:text-[#F5F5F3]"
                >
                  {t.nav.sizeGuide}
                </button>
                <span className="select-none text-white/20" aria-hidden="true">
                  ·
                </span>
                <Link
                  href="/admin"
                  className={`font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    pathname.startsWith("/admin")
                      ? "text-[#3B82F6]"
                      : "text-[#A1A1AA] hover:text-[#F5F5F3]"
                  }`}
                >
                  {adminShortLabel}
                </Link>
              </nav>

              {/* Right: EN / DE Toggle, Mobile Admin, Favorites Counter, BAG [0] */}
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                {/* Instant EN / DE Toggle */}
                <div
                  className="inline-flex items-center border border-white/15 bg-white/[0.04]"
                  role="group"
                  aria-label="Language switcher"
                >
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`px-2 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      locale === "en"
                        ? "bg-[#F5F5F3] font-semibold text-[#0A0A0B]"
                        : "text-[#A1A1AA] hover:text-[#F5F5F3]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("de")}
                    className={`border-l border-white/15 px-2 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      locale === "de"
                        ? "bg-[#F5F5F3] font-semibold text-[#0A0A0B]"
                        : "text-[#A1A1AA] hover:text-[#F5F5F3]"
                    }`}
                  >
                    DE
                  </button>
                </div>

                {/* Mobile Admin Shortcut */}
                <Link
                  href="/admin"
                  aria-label={t.nav.admin}
                  className={`flex h-7 w-7 items-center justify-center border transition-colors md:hidden ${
                    pathname.startsWith("/admin")
                      ? "border-[#3B82F6] bg-[#3B82F6]/15 text-[#3B82F6]"
                      : "border-white/15 bg-white/[0.04] text-[#F5F5F3] hover:border-white/40"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>

                {/* Wishlist Counter */}
                <Link
                  href="/#archive"
                  aria-label={t.nav.saved}
                  className="inline-flex h-7 items-center gap-1.5 border border-white/15 bg-white/[0.04] px-2 font-mono-tech text-[11px] text-[#F5F5F3] transition-colors hover:border-white/40 sm:px-2.5"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favorites.length > 0 ? "text-[#3B82F6]" : "text-[#A1A1AA]"
                    }`}
                    strokeWidth={1.75}
                    fill={favorites.length > 0 ? "currentColor" : "none"}
                  />
                  <span>{favorites.length}</span>
                </Link>

                {/* BAG [0] Trigger */}
                <button
                  type="button"
                  onClick={openCart}
                  data-testid="open-bag-btn"
                  className="inline-flex h-7 items-center gap-1.5 border border-white/25 bg-[#F5F5F3] px-2.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.1em] text-[#0A0A0B] transition-colors hover:border-[#3B82F6] hover:bg-[#3B82F6] hover:text-[#F5F5F3] sm:px-3"
                >
                  <span className="hidden sm:inline">{t.nav.bag}</span>
                  <span className="sm:hidden">BAG</span>
                  <span>[{bagCount}]</span>
                </button>
              </div>
            </div>
          </header>
        </div>

        {/* Page Content (Hero starts at y=0 on Home; offset on subpages) */}
        <main className={isHome ? "flex-1" : "flex-1 pt-[88px] sm:pt-[84px]"}>
          {children}
        </main>

        {/* Dark Atelier Editorial Colophon Footer */}
        <footer className="mt-20 border-t border-[#27272A] bg-[#0A0A0B] text-[#F5F5F3]">
          <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-10 border-b border-[#27272A] pb-12 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="font-display text-xl font-bold uppercase tracking-[0.18em] text-[#F5F5F3]">
                  {t.footer.col1Title}
                </div>
                <p className="mt-3 max-w-md text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  {t.footer.col1Body}
                </p>
                <div className="mt-5 inline-flex items-center gap-2 border border-[#27272A] bg-[#121214] px-3 py-2 font-mono-tech text-[10px] leading-snug text-[#A1A1AA]">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]"
                    aria-hidden="true"
                  />
                  <span>{t.transparencyBanner}</span>
                </div>
              </div>

              <div className="md:col-span-3">
                <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
                  {t.footer.col2Title}
                </div>
                <ul className="mt-4 space-y-2.5 font-mono-tech text-xs text-[#A1A1AA]">
                  <li>
                    <Link
                      href="/#archive"
                      className="transition-colors hover:text-[#F5F5F3]"
                    >
                      01 / {t.nav.catalog}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#lookbook"
                      className="transition-colors hover:text-[#F5F5F3]"
                    >
                      02 / {lookbookLabel}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openSizeGuide("tops")}
                      className="transition-colors hover:text-[#F5F5F3]"
                    >
                      03 / {t.nav.sizeGuide}
                    </button>
                  </li>
                  <li>
                    <Link
                      href="/admin"
                      className="transition-colors hover:text-[#3B82F6]"
                    >
                      04 / {t.nav.admin}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={openCart}
                      className="transition-colors hover:text-[#F5F5F3]"
                    >
                      05 / {t.nav.bag} [{bagCount}]
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4">
                <div className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-[#71717A]">
                  {t.footer.col3Title}
                </div>
                <ul className="mt-4 space-y-2 text-xs text-[#A1A1AA]">
                  {t.footer.col3Points.map((pt) => (
                    <li key={pt} className="flex gap-2.5">
                      <span className="font-mono-tech text-[#3B82F6]">/</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="font-mono-tech text-[11px] text-[#71717A]">
                {t.footer.copyright}
              </p>

              <div className="flex items-center gap-3">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                  {t.footer.languageLabel}
                </span>
                <div className="inline-flex border border-[#27272A] bg-[#121214]">
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      locale === "en"
                        ? "bg-[#F5F5F3] font-semibold text-[#0A0A0B]"
                        : "text-[#A1A1AA] hover:text-[#F5F5F3]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("de")}
                    className={`border-l border-[#27272A] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] transition-colors ${
                      locale === "de"
                        ? "bg-[#F5F5F3] font-semibold text-[#0A0A0B]"
                        : "text-[#A1A1AA] hover:text-[#F5F5F3]"
                    }`}
                  >
                    DE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </footer>

        {/* Mounted Overlays */}
        <CartDrawer open={cartOpen} onClose={closeCart} />
        <ProductQuickViewModal
          productId={quickViewId}
          onClose={() => setQuickViewId(null)}
          onOpenSizeGuide={(tab) => openSizeGuide(tab)}
          onOpenCart={openCart}
        />
        {sizeGuideOpen && (
          <SizeGuideModal
            key={sizeGuideTab}
            initialTab={sizeGuideTab}
            onClose={() => setSizeGuideOpen(false)}
          />
        )}
      </div>
    </ShopUIContext.Provider>
  );
}
