"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Ruler, ShoppingBag, SlidersHorizontal } from "lucide-react";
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

  return (
    <ShopUIContext.Provider value={contextValue}>
      <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#111111]">
        {/* Top Transparency Strip */}
        <div className="border-b border-[#111111] bg-[#111111] px-4 py-2 text-center font-mono-tech text-[10px] tracking-[0.06em] text-[#F7F7F5] sm:text-[11px]">
          {t.transparencyBanner}
        </div>

        {/* Sticky Swiss Architectural Navbar */}
        <header className="sticky top-0 z-30 border-b border-[#D8D8D2] bg-[#F7F7F5]/95 backdrop-blur-xs">
          <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            {/* Brand Wordmark */}
            <Link href="/" className="flex items-baseline gap-3">
              <span className="font-display text-xl font-semibold tracking-[0.14em] text-[#111111]">
                STOFFWERK
              </span>
              <span className="hidden border-l border-[#D8D8D2] pl-3 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56] md:inline">
                {t.tagline}
              </span>
            </Link>

            {/* Primary Nav */}
            <nav className="hidden items-center gap-6 md:flex">
              <Link
                href="/#archive"
                className={`font-mono-tech text-xs uppercase tracking-[0.1em] transition-colors ${
                  pathname === "/"
                    ? "text-[#111111] underline decoration-[#1D4E89] decoration-2 underline-offset-8"
                    : "text-[#5A5A56] hover:text-[#111111]"
                }`}
              >
                {t.nav.catalog}
              </Link>
              <button
                type="button"
                onClick={() => openSizeGuide("tops")}
                className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[#5A5A56] transition-colors hover:text-[#111111]"
              >
                <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.nav.sizeGuide}</span>
              </button>
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.1em] transition-colors ${
                  pathname.startsWith("/admin")
                    ? "text-[#1D4E89] underline decoration-[#1D4E89] decoration-2 underline-offset-8"
                    : "text-[#5A5A56] hover:text-[#111111]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{t.nav.admin}</span>
              </Link>
            </nav>

            {/* Utility Cluster: Language + Mobile Admin + Saved + Bag */}
            <div className="flex items-center gap-2">
              {/* Instant EN / DE Toggle */}
              <div
                className="inline-flex border border-[#D8D8D2] bg-[#FFFFFF]"
                role="group"
                aria-label="Language switcher"
              >
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={`px-2.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] transition-colors ${
                    locale === "en"
                      ? "bg-[#111111] text-[#FFFFFF]"
                      : "text-[#5A5A56] hover:text-[#111111]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("de")}
                  className={`border-l border-[#D8D8D2] px-2.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] transition-colors ${
                    locale === "de"
                      ? "bg-[#111111] text-[#FFFFFF]"
                      : "text-[#5A5A56] hover:text-[#111111]"
                  }`}
                >
                  DE
                </button>
              </div>

              {/* Mobile Admin Link */}
              <Link
                href="/admin"
                aria-label={t.nav.admin}
                className="flex h-9 items-center justify-center border border-[#D8D8D2] bg-[#FFFFFF] px-2.5 font-mono-tech text-[11px] uppercase text-[#111111] md:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </Link>

              {/* Wishlist Indicator */}
              <Link
                href="/#archive"
                aria-label={t.nav.saved}
                className="hidden h-9 items-center gap-1.5 border border-[#D8D8D2] bg-[#FFFFFF] px-3 font-mono-tech text-xs text-[#111111] transition-colors hover:border-[#111111] sm:inline-flex"
              >
                <Heart
                  className="h-3.5 w-3.5"
                  strokeWidth={1.75}
                  fill={favorites.length > 0 ? "#111111" : "none"}
                />
                <span>{favorites.length}</span>
              </Link>

              {/* Bag Button */}
              <button
                type="button"
                onClick={openCart}
                data-testid="open-bag-btn"
                className="inline-flex h-9 items-center gap-2 border border-[#111111] bg-[#111111] px-3.5 font-mono-tech text-xs uppercase tracking-[0.08em] text-[#FFFFFF] transition-colors hover:border-[#1D4E89] hover:bg-[#1D4E89]"
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="hidden sm:inline">{t.nav.bag}</span>
                <span className="border-l border-[#FFFFFF]/30 pl-2">
                  {bagCount}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">{children}</main>

        {/* Architectural Footer */}
        <footer className="mt-16 border-t border-[#111111] bg-[#ECECE8] text-[#111111]">
          <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 border-b border-[#D8D8D2] pb-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <div className="font-display text-lg font-semibold tracking-[0.14em]">
                  {t.footer.col1Title}
                </div>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5A5A56]">
                  {t.footer.col1Body}
                </p>
                <div className="mt-4 inline-block border border-[#111111]/25 bg-[#F7F7F5] px-3 py-1.5 font-mono-tech text-[10px] leading-snug text-[#111111]">
                  {t.transparencyBanner}
                </div>
              </div>

              <div className="md:col-span-3">
                <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5A5A56]">
                  {t.footer.col2Title}
                </div>
                <ul className="mt-3 space-y-2 font-mono-tech text-xs">
                  <li>
                    <Link href="/#archive" className="hover:text-[#1D4E89]">
                      → {t.nav.catalog}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openSizeGuide("tops")}
                      className="hover:text-[#1D4E89]"
                    >
                      → {t.nav.sizeGuide}
                    </button>
                  </li>
                  <li>
                    <Link href="/admin" className="hover:text-[#1D4E89]">
                      → {t.nav.admin}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={openCart}
                      className="hover:text-[#1D4E89]"
                    >
                      → {t.nav.bag} ({bagCount})
                    </button>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4">
                <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5A5A56]">
                  {t.footer.col3Title}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-[#5A5A56]">
                  {t.footer.col3Points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <span className="font-mono-tech text-[#1D4E89]">/</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="font-mono-tech text-[11px] text-[#5A5A56]">
                {t.footer.copyright}
              </p>

              <div className="flex items-center gap-3">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#5A5A56]">
                  {t.footer.languageLabel}
                </span>
                <div className="inline-flex border border-[#111111]/30 bg-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    className={`px-3 py-1 font-mono-tech text-[11px] uppercase ${
                      locale === "en"
                        ? "bg-[#111111] text-[#FFFFFF]"
                        : "text-[#5A5A56] hover:text-[#111111]"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("de")}
                    className={`border-l border-[#111111]/30 px-3 py-1 font-mono-tech text-[11px] uppercase ${
                      locale === "de"
                        ? "bg-[#111111] text-[#FFFFFF]"
                        : "text-[#5A5A56] hover:text-[#111111]"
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
