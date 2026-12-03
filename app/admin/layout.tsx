import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/cms/auth";

export const metadata = { title: "Marrige CMS", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <div className="min-h-screen bg-[#f7f6f3] text-slate-900">{children}</div>;
}
