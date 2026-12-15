"use client";

import { useEffect, useState } from "react";
import { Ruler, X } from "lucide-react";
import { TOPS_SIZE_GUIDE, TROUSER_SIZE_GUIDE } from "@/data/seed";
import { COPY } from "@/lib/i18n";
import { useShopStore } from "@/lib/store";

interface SizeGuideModalProps {
  initialTab?: "tops" | "trousers" | "accessories";
  onClose: () => void;
}

export function SizeGuideModal({
  initialTab = "tops",
  onClose,
}: SizeGuideModalProps) {
  const { locale } = useShopStore();
  const t = COPY[locale].sizeGuide;
  const [tab, setTab] = useState<"tops" | "trousers" | "accessories">(
    initialTab
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#27272A] bg-[#121214] text-[#F5F5F3] shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#27272A] bg-[#0A0A0B] px-6 py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#3B82F6]">
              <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>CM · STUDIO MEASUREMENTS</span>
            </div>
            <h2
              id="size-guide-title"
              className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#F5F5F3]"
            >
              {t.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#27272A] bg-[#18181B] text-[#F5F5F3] transition-colors hover:border-[#52525B] hover:bg-[#27272A]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-3 border-b border-[#27272A] bg-[#0A0A0B]">
          {(
            [
              { id: "tops", label: t.tabTops },
              { id: "trousers", label: t.tabTrousers },
              { id: "accessories", label: t.tabAccessories },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`border-r border-[#27272A] px-3 py-3 text-left font-mono-tech text-[10.5px] uppercase tracking-[0.08em] transition-colors last:border-r-0 ${
                  active
                    ? "border-b-2 border-b-[#3B82F6] bg-[#18181B] font-semibold text-[#F5F5F3]"
                    : "text-[#A1A1AA] hover:bg-[#121214] hover:text-[#F5F5F3]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-6">
          {tab === "tops" && (
            <div className="overflow-x-auto border border-[#27272A]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#27272A] bg-[#0A0A0B] font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                    <th className="border-r border-[#27272A] px-4 py-3 font-medium">
                      {t.colSize}
                    </th>
                    <th className="border-r border-[#27272A] px-4 py-3 font-medium">
                      {t.colChest}
                    </th>
                    <th className="border-r border-[#27272A] px-4 py-3 font-medium">
                      {t.colLength}
                    </th>
                    <th className="px-4 py-3 font-medium">{t.colShoulder}</th>
                  </tr>
                </thead>
                <tbody className="font-mono-tech text-sm">
                  {TOPS_SIZE_GUIDE.map((row) => (
                    <tr
                      key={row.size}
                      className="border-b border-[#27272A] last:border-b-0 odd:bg-[#121214] even:bg-[#18181B]/60"
                    >
                      <td className="border-r border-[#27272A] px-4 py-3 font-semibold text-[#60A5FA]">
                        {row.size}
                      </td>
                      <td className="border-r border-[#27272A] px-4 py-3 text-[#F5F5F3]">
                        {row.chest}
                      </td>
                      <td className="border-r border-[#27272A] px-4 py-3 text-[#F5F5F3]">
                        {row.length}
                      </td>
                      <td className="px-4 py-3 text-[#F5F5F3]">
                        {row.shoulder}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "trousers" && (
            <div className="overflow-x-auto border border-[#27272A]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#27272A] bg-[#0A0A0B] font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#A1A1AA]">
                    <th className="border-r border-[#27272A] px-3 py-3 font-medium">
                      {t.colSize}
                    </th>
                    <th className="border-r border-[#27272A] px-3 py-3 font-medium">
                      {t.colWaist}
                    </th>
                    <th className="border-r border-[#27272A] px-3 py-3 font-medium">
                      {t.colRise}
                    </th>
                    <th className="border-r border-[#27272A] px-3 py-3 font-medium">
                      {t.colInseam}
                    </th>
                    <th className="px-3 py-3 font-medium">{t.colHem}</th>
                  </tr>
                </thead>
                <tbody className="font-mono-tech text-sm">
                  {TROUSER_SIZE_GUIDE.map((row) => (
                    <tr
                      key={row.size}
                      className="border-b border-[#27272A] last:border-b-0 odd:bg-[#121214] even:bg-[#18181B]/60"
                    >
                      <td className="border-r border-[#27272A] px-3 py-3 font-semibold text-[#60A5FA]">
                        {row.size}
                      </td>
                      <td className="border-r border-[#27272A] px-3 py-3 text-[#F5F5F3]">
                        {row.waist}
                      </td>
                      <td className="border-r border-[#27272A] px-3 py-3 text-[#F5F5F3]">
                        {row.rise}
                      </td>
                      <td className="border-r border-[#27272A] px-3 py-3 text-[#F5F5F3]">
                        {row.inseam}
                      </td>
                      <td className="px-3 py-3 text-[#F5F5F3]">{row.hem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "accessories" && (
            <div className="border border-[#27272A] bg-[#0A0A0B] p-5">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#3B82F6]">
                OS · ONE SIZE SPECIFICATIONS
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#F5F5F3]">
                {t.accessoriesNote}
              </p>
            </div>
          )}

          {/* Fit Architecture Notes */}
          <div className="mt-5 border border-[#27272A] bg-[#0A0A0B] p-4">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#71717A]">
              {t.fitNotesTitle}
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              {t.fitNotes.map((note) => (
                <li key={note} className="flex gap-2">
                  <span className="font-mono-tech text-[#3B82F6]">—</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
