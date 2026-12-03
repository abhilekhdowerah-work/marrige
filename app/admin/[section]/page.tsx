import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/cms/auth";
import { CmsWorkspace } from "@/components/admin/cms-workspace";

const supported = new Set(["website-content","events","our-story","family","gallery","translations","themes","games","submissions","revisions","settings"]);
export const dynamic = "force-dynamic";

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  if (!supported.has(section)) notFound();
  return <CmsWorkspace section={section}/>;
}
