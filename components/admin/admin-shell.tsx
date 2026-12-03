"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays, ChevronRight, Clock3, FileImage, FileText,
  Gamepad2, Heart, Languages, LayoutDashboard, Menu, Monitor, Palette, Settings,
  ShieldCheck, Users, X, LogOut, ExternalLink
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Website Content", href: "/admin/website-content", icon: FileText },
  { label: "Events & Schedule", href: "/admin/events", icon: CalendarDays },
  { label: "Our Story", href: "/admin/our-story", icon: Heart },
  { label: "Family", href: "/admin/family", icon: Users },
  { label: "Gallery & Media", href: "/admin/gallery", icon: FileImage },
  { label: "Translations", href: "/admin/translations", icon: Languages },
  { label: "Themes & Appearance", href: "/admin/themes", icon: Palette },
  { label: "Mini Games", href: "/admin/games", icon: Gamepad2 },
  { label: "RSVP & Guestbook", href: "/admin/submissions", icon: ShieldCheck },
  { label: "Revision History", href: "/admin/revisions", icon: Clock3 },
  { label: "Settings", href: "/admin/settings", icon: Settings }
];

function titleFor(pathname: string) {
  if (pathname === "/admin/dashboard") return "Overview";
  return navigation.find(item => item.href === pathname)?.label ?? "CMS workspace";
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    if (isLogin) return;
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/admin/session", { method: "POST", cache: "no-store" });
        if (active && response.status === 401) {
          router.replace("/admin/login");
          router.refresh();
        }
      } catch { /* A transient network error should not sign the administrator out. */ }
    };
    void refresh();
    const interval = window.setInterval(() => void refresh(), 45 * 60 * 1000);
    return () => { active = false; window.clearInterval(interval); };
  }, [isLogin, router]);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.replace("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  if (isLogin) return <>{children}</>;

  const activeTitle = titleFor(pathname);
  const sidebar = (
    <aside className="flex h-full w-[264px] shrink-0 flex-col border-r border-[#e8e6e0] bg-white">
      <div className="flex h-[76px] items-center gap-3 border-b border-[#efede8] px-6">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#17263b] text-sm font-semibold tracking-tight text-[#d7bd8d]">M.</div>
        <div><p className="text-[14px] font-semibold tracking-tight text-[#17263b]">Marrige</p><p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#a18a63]">Content studio</p></div>
      </div>
      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#aaa69e]">Workspace</p>
        {navigation.map(item => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/admin/dashboard" && pathname.startsWith(item.href + "/"));
          return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined}
            className={`group flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${active ? "bg-[#f2efe8] text-[#17263b]" : "text-[#777a80] hover:bg-[#f8f7f4] hover:text-[#17263b]"}`}>
            <Icon size={16} strokeWidth={1.8} className={active ? "text-[#a8864e]" : "text-[#999b9e] group-hover:text-[#a8864e]"} />
            <span>{item.label}</span>
            {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#b99a64]" />}
          </Link>;
        })}
      </nav>
      <div className="border-t border-[#efede8] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-[#f8f7f4] p-3">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-[#e9e2d5] text-xs font-semibold text-[#6d5838]">A</div>
          <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-[#303844]">Administrator</p><p className="text-[10px] text-[#93949a]">Single-admin access</p></div>
          <ShieldCheck size={15} className="text-[#a8864e]" />
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f7f6f3] text-[#263244]">
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">{sidebar}</div>
      {mobileOpen && <div className="fixed inset-0 z-40 lg:hidden"><button aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="absolute inset-0 bg-[#17263b]/35" /><div className="relative h-full w-[min(84vw,300px)]">{sidebar}<button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="absolute right-3 top-5 rounded-lg p-2 text-[#777]"><X size={18}/></button></div></div>}
      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e8e6e0] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button aria-label="Open navigation" onClick={() => setMobileOpen(true)} className="rounded-lg border border-[#e8e6e0] p-2 text-[#596273] lg:hidden"><Menu size={18}/></button>
            <div><div className="hidden items-center gap-2 text-[11px] text-[#9b9ca0] sm:flex"><span>Workspace</span><ChevronRight size={12}/><span className="text-[#6c7480]">{activeTitle}</span></div><h1 className="text-[16px] font-semibold tracking-tight text-[#17263b]">{activeTitle}</h1></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden items-center gap-2 rounded-full border border-[#e8e4da] bg-[#fbfaf7] px-3 py-1.5 text-[11px] font-medium text-[#77766f] sm:inline-flex"><span className="h-1.5 w-1.5 rounded-full bg-[#c29d5e]"/> Draft workspace</span>
            <Link href="/en" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#e7e5df] px-3 py-2 text-xs font-medium text-[#596273] transition hover:bg-[#f8f7f4]"><Monitor size={14}/><span className="hidden sm:inline">Preview site</span><ExternalLink size={12}/></Link>
            <button onClick={logout} disabled={loggingOut} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-[#7d7e83] hover:bg-[#f7f6f3] hover:text-[#17263b] disabled:opacity-50" aria-label="Sign out"><LogOut size={15}/><span className="hidden sm:inline">{loggingOut ? "Signing out…" : "Sign out"}</span></button>
          </div>
        </header>
        <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">{children}</main>
        <footer className="border-t border-[#e8e6e0] px-7 py-4 text-[10px] text-[#a3a29d] lg:px-9">Marrige CMS <span className="px-1.5">·</span> Private administrator workspace</footer>
      </div>
    </div>
  );
}
