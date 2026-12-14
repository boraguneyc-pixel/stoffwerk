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
  const [tab, setTab] = useState<"tops" | "trousers" | "accessories">(initialTab);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl border border-[#111111] bg-[#FFFFFF] text-[#111111]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#D8D8D2] bg-[#F7F7F5] px-6 py-5">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#1D4E89]">
              <Ruler className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>CM · STUDIO MEASUREMENTS</span>
            </div>
            <h2
              id="size-guide-title"
              className="mt-1 font-display text-2xl font-medium tracking-tight"
            >
              {t.title}
            </h2>
            <p className="mt-1 text-sm text-[#5A5A56]">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-9 w-9 items-center justify-center border border-[#D8D8D2] bg-[#FFFFFF] text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-3 border-b border-[#D8D8D2] bg-[#ECECE8]">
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
                className={`border-r border-[#D8D8D2] px-3 py-3 text-left font-mono-tech text-[11px] uppercase tracking-[0.08em] transition-colors last:border-r-0 ${
                  active
                    ? "bg-[#111111] text-[#FFFFFF]"
                    : "bg-[#ECECE8] text-[#5A5A56] hover:bg-[#FFFFFF] hover:text-[#111111]"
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
            <div className="overflow-x-auto border border-[#D8D8D2]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#D8D8D2] bg-[#F7F7F5] font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#5A5A56]">
                    <th className="border-r border-[#D8D8D2] px-4 py-3 font-medium">
                      {t.colSize}
                    </th>
                    <th className="border-r border-[#D8D8D2] px-4 py-3 font-medium">
                      {t.colChest}
                    </th>
                    <th className="border-r border-[#D8D8D2] px-4 py-3 font-medium">
                      {t.colLength}
                    </th>
                    <th className="px-4 py-3 font-medium">{t.colShoulder}</th>
                  </tr>
                </thead>
                <tbody className="font-mono-tech text-sm">
                  {TOPS_SIZE_GUIDE.map((row) => (
                    <tr
                      key={row.size}
                      className="border-b border-[#D8D8D2] last:border-b-0 odd:bg-[#FFFFFF] even:bg-[#F7F7F5]/60"
                    >
                      <td className="border-r border-[#D8D8D2] px-4 py-3 font-semibold text-[#111111]">
                        {row.size}
                      </td>
                      <td className="border-r border-[#D8D8D2] px-4 py-3 text-[#111111]">
                        {row.chest}
                      </td>
                      <td className="border-r border-[#D8D8D2] px-4 py-3 text-[#111111]">
                        {row.length}
                      </td>
                      <td className="px-4 py-3 text-[#111111]">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "trousers" && (
            <div className="overflow-x-auto border border-[#D8D8D2]">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#D8D8D2] bg-[#F7F7F5] font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#5A5A56]">
                    <th className="border-r border-[#D8D8D2] px-3 py-3 font-medium">
                      {t.colSize}
                    </th>
                    <th className="border-r border-[#D8D8D2] px-3 py-3 font-medium">
                      {t.colWaist}
                    </th>
                    <th className="border-r border-[#D8D8D2] px-3 py-3 font-medium">
                      {t.colRise}
                    </th>
                    <th className="border-r border-[#D8D8D2] px-3 py-3 font-medium">
                      {t.colInseam}
                    </th>
                    <th className="px-3 py-3 font-medium">{t.colHem}</th>
                  </tr>
                </thead>
                <tbody className="font-mono-tech text-sm">
                  {TROUSER_SIZE_GUIDE.map((row) => (
                    <tr
                      key={row.size}
                      className="border-b border-[#D8D8D2] last:border-b-0 odd:bg-[#FFFFFF] even:bg-[#F7F7F5]/60"
                    >
                      <td className="border-r border-[#D8D8D2] px-3 py-3 font-semibold">
                        {row.size}
                      </td>
                      <td className="border-r border-[#D8D8D2] px-3 py-3">
                        {row.waist}
                      </td>
                      <td className="border-r border-[#D8D8D2] px-3 py-3">
                        {row.rise}
                      </td>
                      <td className="border-r border-[#D8D8D2] px-3 py-3">
                        {row.inseam}
                      </td>
                      <td className="px-3 py-3">{row.hem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "accessories" && (
            <div className="border border-[#D8D8D2] bg-[#F7F7F5] p-5">
              <div className="font-mono-tech text-xs uppercase tracking-[0.12em] text-[#1D4E89]">
                OS · ONE SIZE SPECIFICATIONS
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#111111]">
                {t.accessoriesNote}
              </p>
            </div>
          )}

          {/* Fit architecture notes */}
          <div className="mt-5 border border-[#D8D8D2] bg-[#F7F7F5] p-4">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#5A5A56]">
              {t.fitNotesTitle}
            </div>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#111111]">
              {t.fitNotes.map((note) => (
                <li key={note} className="flex gap-2">
                  <span className="font-mono-tech text-[#1D4E89]">—</span>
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
