import { Suspense } from "react";
import { AdminPanelView } from "@/components/AdminPanelView";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-12 font-mono-tech text-xs uppercase tracking-[0.14em] text-[#A1A1AA] sm:px-6 lg:px-10">
          Loading Studio Console…
        </div>
      }
    >
      <AdminPanelView />
    </Suspense>
  );
}
