import { Suspense } from "react";
import { AdminPanelView } from "@/components/AdminPanelView";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 py-12 font-mono-tech text-xs uppercase tracking-[0.12em] text-[#5A5A56] sm:px-6 lg:px-8">
          Loading Studio Admin…
        </div>
      }
    >
      <AdminPanelView />
    </Suspense>
  );
}
