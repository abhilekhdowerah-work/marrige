import type { ReactNode } from "react";

export const metadata = { title: "Marrige CMS", robots: { index: false, follow: false } };

// Authentication is enforced by protected page handlers. The login route must remain reachable.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-[#f7f6f3] text-slate-900">{children}</div>;
}
