import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/cms/auth";
import { ArrowUpRight, CircleDashed } from "lucide-react";

const sections: Record<string, { title: string; description: string; detail: string }> = {
  "website-content": { title: "Website Content", description: "Manage the words and page sections guests see across your wedding website.", detail: "The visual editor and page-level publishing workflow will be added in the next CMS implementation phase." },
  events: { title: "Events & Schedule", description: "Organise ceremony details, event times, venues and directions.", detail: "Event editing is not enabled yet. Existing wedding schedule content remains unchanged." },
  "our-story": { title: "Our Story", description: "Shape the milestones and memories that tell your story.", detail: "Story editing is not enabled yet. Existing public story content remains unchanged." },
  family: { title: "Family", description: "Manage family introductions, relationships and portraits.", detail: "Family editing is not enabled yet. Existing public family content remains unchanged." },
  gallery: { title: "Gallery & Media", description: "Organise photographs, albums, captions and accessible descriptions.", detail: "Media management is not enabled yet. Existing gallery assets remain unchanged." },
  translations: { title: "Translations", description: "Review and maintain content in English, Assamese, Sanskrit and Hindi.", detail: "Translation editing is not enabled yet. Existing locale catalogs remain unchanged." },
  themes: { title: "Themes & Appearance", description: "Review the five visual experiences available on the wedding website.", detail: "Theme configuration is not enabled yet. All existing themes remain available to visitors." },
  games: { title: "Mini Games", description: "Manage the interactive games available to your guests.", detail: "Game configuration is not enabled yet. Existing games remain unchanged." },
  submissions: { title: "RSVP & Guestbook", description: "Review guest responses and messages submitted through the public website.", detail: "Submission review and moderation will be implemented in a later phase. No guest data is modified here." },
  revisions: { title: "Revision History", description: "Review saved changes and the publication timeline.", detail: "Revision comparison and restore controls are not enabled yet. No revisions have been changed." },
  settings: { title: "Settings", description: "Manage administrator and website configuration.", detail: "Settings editing is not enabled yet. Authentication and administrator access remain unchanged." }
};
export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  const item = sections[section];
  if (!item) notFound();
  return <div className="mx-auto max-w-4xl">
    <div className="mb-8 flex items-center gap-2 text-[11px] text-[#9b9ca0]"><Link href="/admin/dashboard" className="hover:text-[#17263b]">Overview</Link><span>/</span><span className="text-[#68717d]">{item.title}</span></div>
    <div className="rounded-2xl border border-[#e8e6e0] bg-white p-7 shadow-[0_8px_28px_rgba(28,35,45,0.035)] sm:p-10">
      <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f4f0e7] text-[#a8864e]"><CircleDashed size={22}/></div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a8864e]">CMS module</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17263b]">{item.title}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#777d86]">{item.description}</p>
      <div className="mt-8 rounded-xl border border-[#eee9df] bg-[#fbfaf7] p-5"><p className="text-sm font-semibold text-[#4a5360]">Not available yet</p><p className="mt-2 text-sm leading-6 text-[#83858a]">{item.detail}</p></div>
      <Link href="/admin/dashboard" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#17263b] hover:text-[#a8864e]">Back to overview <ArrowUpRight size={15}/></Link>
    </div>
  </div>;
}
