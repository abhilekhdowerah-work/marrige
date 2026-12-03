import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";

const sections = [
  ["Wedding settings", "Edit names, date, venue and contact details", "settings"],
  ["Pages & visual editor", "Manage page sections and multilingual content", "pages"],
  ["Events", "Manage the wedding schedule and venues", "events"],
  ["Our story", "Edit the couple's timeline", "story"],
  ["Family", "Manage family introductions", "family"],
  ["Gallery & media", "Organise photographs and image descriptions", "gallery"],
  ["Themes & games", "Configure existing themes and mini-games", "experience"],
  ["RSVP & guestbook", "Review submissions and moderate wishes", "submissions"],
  ["Revisions & publishing", "Review drafts before manual publication", "publishing"]
] as const;

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7e2d8] pb-7">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a7864c]">Marrige CMS</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#17263b]">Dashboard</h1><p className="mt-2 text-sm text-slate-500">Your private wedding website workspace</p></div>
        <form action="/api/admin/logout" method="post"><button formAction="/api/admin/logout" className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Sign out</button></form>
      </header>
      <section className="mt-8 rounded-xl border border-[#eadfc9] bg-[#fbf8f1] p-5 sm:p-6">
        <p className="text-sm font-semibold text-[#755d35]">Publishing is not connected yet</p>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-[#786e5d]">The CMS foundation is being installed. Content changes will remain private until draft editing, secure preview and explicit manual publishing are implemented.</p>
      </section>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(([title, description, slug]) => <article key={slug} className="rounded-xl border border-[#e8e4dc] bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><h2 className="font-semibold text-[#17263b]">{title}</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Planned</span></div><p className="mt-2 text-sm leading-6 text-slate-500">{description}</p></article>)}
      </div>
      <p className="mt-8 text-xs text-slate-400">Signed in as {admin.email ?? "administrator"} · Single-admin access</p>
    </main>
  );
}
