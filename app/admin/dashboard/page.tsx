import Link from "next/link";
import { requireAdmin } from "@/lib/cms/auth";
import { getDashboardData } from "@/lib/cms/dashboard";
import {
  ArrowDownRight, ArrowUpRight, CalendarPlus, CheckCircle2, Clock3, FileImage,
  FileText, HeartHandshake, LockKeyhole, MessageCircle, Monitor, Plus, Sparkles, Users, type LucideIcon
} from "lucide-react";

export const dynamic = "force-dynamic";

function Metric({ label, value, note, icon: Icon }: { label: string; value: number | null; note: string; icon: LucideIcon }) {
  return <article className="rounded-xl border border-[#e9e6df] bg-white p-5 shadow-[0_5px_20px_rgba(28,35,45,0.025)]">
    <div className="flex items-center justify-between"><span className="text-[12px] font-medium text-[#7c8189]">{label}</span><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f5f2eb] text-[#a8864e]"><Icon size={16}/></span></div>
    <p className="mt-4 text-[30px] font-semibold leading-none tracking-tight text-[#17263b]">{value === null ? "—" : value.toLocaleString("en-IN")}</p>
    <p className="mt-2 text-[11px] text-[#a0a1a3]">{note}</p>
  </article>;
}

const actions = [
  { title: "Edit website content", description: "Pages and section copy", href: "/admin/website-content", icon: FileText },
  { title: "Manage gallery", description: "Photos and albums", href: "/admin/gallery", icon: FileImage },
  { title: "Add wedding event", description: "Schedule and venue details", href: "/admin/events", icon: CalendarPlus },
  { title: "Review RSVP", description: "Guest responses and wishes", href: "/admin/submissions", icon: HeartHandshake },
  { title: "Preview website", description: "Open the public experience", href: "/en", icon: Monitor, external: true },
  { title: "Review revisions", description: "Draft and publishing history", href: "/admin/revisions", icon: Clock3 }
];

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const data = await getDashboardData();
  const publishedLabel = data.publishedAt ? new Date(data.publishedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "No publication record";
  return <div className="space-y-8">
    <section className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a8864e]">Friday, your workspace</p><h2 className="mt-2 text-[27px] font-semibold tracking-tight text-[#17263b] sm:text-[30px]">Good to see you</h2><p className="mt-2 text-sm text-[#858991]">Here’s what’s happening across your wedding website.</p></div>
      <div className="flex items-center gap-2 rounded-lg border border-[#e8e4da] bg-white px-3 py-2 text-[11px] text-[#777d86]"><span className={`h-1.5 w-1.5 rounded-full ${data.available ? "bg-[#68a27a]" : "bg-[#c39c5e]"}`}/>{data.available ? "Connected data" : "Waiting for data connection"}</div>
    </section>

    {!data.available && <section className="flex gap-3 rounded-xl border border-[#eadfc9] bg-[#fbf8f1] p-4 sm:p-5"><div className="mt-0.5 text-[#a8864e]"><Sparkles size={17}/></div><div><p className="text-sm font-semibold text-[#5e4d32]">Your dashboard is ready for real data</p><p className="mt-1 text-xs leading-6 text-[#81745f]">Statistics will appear after Supabase is configured and the relevant database migrations are applied. No sample numbers are being shown.</p></div></section>}

    <section><div className="mb-4 flex items-center justify-between"><h3 className="text-[13px] font-semibold text-[#344052]">Guest activity</h3><Link href="/admin/submissions" className="text-[11px] font-semibold text-[#a8864e] hover:text-[#80643c]">View submissions <ArrowUpRight size={12} className="ml-1 inline"/></Link></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Total RSVP submissions" value={data.totalRsvps} note="All submitted invitations" icon={Users}/>
        <Metric label="Attending guests" value={data.attending} note="Guests who accepted" icon={CheckCircle2}/>
        <Metric label="Declined invitations" value={data.declined} note="Guests unable to attend" icon={ArrowDownRight}/>
        <Metric label="Guestbook messages" value={data.guestbookMessages} note="Wishes from your guests" icon={MessageCircle}/>
      </div>
    </section>

    <section className="grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
      <div className="rounded-xl border border-[#e9e6df] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between"><div><h3 className="text-[13px] font-semibold text-[#344052]">Quick actions</h3><p className="mt-1 text-[11px] text-[#999ba0]">Jump into a part of your wedding website</p></div><span className="rounded-lg bg-[#f5f2eb] p-2 text-[#a8864e]"><Plus size={15}/></span></div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {actions.map(action => { const Icon = action.icon; return <Link key={action.href} href={action.href} target={action.external ? "_blank" : undefined} rel={action.external ? "noreferrer" : undefined} className="group flex items-center gap-3 rounded-lg border border-[#f0eee9] p-3 transition hover:border-[#d9c9a9] hover:bg-[#fcfbf8]">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f5f2eb] text-[#a8864e]"><Icon size={16}/></span><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-[#3b4655]">{action.title}</span><span className="mt-0.5 block text-[10px] text-[#999ba0]">{action.description}</span></span><ArrowUpRight size={14} className="text-[#b2afa7] transition group-hover:text-[#a8864e]"/>
          </Link>; })}
          <div aria-disabled="true" title="Publishing will be enabled after the publishing workflow is implemented" className="flex cursor-not-allowed items-center gap-3 rounded-lg border border-dashed border-[#e8e4da] bg-[#fbfaf7] p-3 opacity-75">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f0eee8] text-[#99958b]"><LockKeyhole size={16}/></span><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-[#737780]">Publish changes</span><span className="mt-0.5 block text-[10px] text-[#999ba0]">Publishing workflow not connected</span></span>
          </div>
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-[#e9e6df] bg-white p-5 sm:p-6">
          <h3 className="text-[13px] font-semibold text-[#344052]">Publishing status</h3>
          <div className="mt-4 flex items-center justify-between border-b border-[#f0eee9] pb-3"><span className="text-[11px] text-[#858991]">Workspace</span><span className="rounded-full bg-[#f5f2eb] px-2.5 py-1 text-[10px] font-semibold text-[#8b7047]">Draft mode</span></div>
          <div className="flex items-center justify-between border-b border-[#f0eee9] py-3"><span className="text-[11px] text-[#858991]">Unpublished revisions</span><span className="text-[12px] font-semibold text-[#344052]">{data.draftChanges === null ? "—" : data.draftChanges}</span></div>
          <div className="flex items-center justify-between pt-3"><span className="text-[11px] text-[#858991]">Last published</span><span className="max-w-[55%] text-right text-[11px] font-medium text-[#68717d]">{publishedLabel}</span></div>
          <p className="mt-4 rounded-lg bg-[#fbfaf7] p-3 text-[10px] leading-5 text-[#92918b]">Publishing controls remain separate from editing. Changes are not published automatically.</p>
        </div>
        <div className="rounded-xl border border-[#e9e6df] bg-white p-5 sm:p-6"><h3 className="text-[13px] font-semibold text-[#344052]">Administrator</h3><p className="mt-3 text-[12px] font-medium text-[#4b5665]">{admin.email ?? "Signed-in administrator"}</p><p className="mt-1 text-[10px] text-[#999ba0]">Single administrator account</p></div>
      </div>
    </section>

    <section className="rounded-xl border border-[#e9e6df] bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between"><div><h3 className="text-[13px] font-semibold text-[#344052]">Recent activity</h3><p className="mt-1 text-[11px] text-[#999ba0]">Latest guest submissions</p></div><ActivityIcon/></div>
      {data.recent.length === 0 ? <div className="mt-5 rounded-lg border border-dashed border-[#e9e6df] px-4 py-8 text-center"><p className="text-[12px] font-medium text-[#747b85]">No recent activity</p><p className="mt-1 text-[11px] text-[#a0a1a3]">New guest submissions will appear here when available.</p></div> : <div className="mt-4 divide-y divide-[#f0eee9]">{data.recent.map(item => <div key={item.id} className="flex items-center justify-between gap-4 py-3"><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#f5f2eb] text-[#a8864e]">{item.type === "rsvp" ? <Users size={14}/> : <MessageCircle size={14}/>}</span><div><p className="text-[12px] font-medium text-[#4b5665]">{item.change_summary || item.entity_type.replaceAll("_", " ")}</p><p className="text-[10px] text-[#a0a1a3]">Content revision</p></div></div><time className="shrink-0 text-[10px] text-[#999ba0]">{new Date(item.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</time></div>)}</div>}
    </section>
  </div>;
}

function ActivityIcon() { return <span className="rounded-lg bg-[#f5f2eb] p-2 text-[#a8864e]"><Clock3 size={15}/></span>; }
