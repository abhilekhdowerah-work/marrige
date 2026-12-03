import "server-only";

type Submission = { id: string; type: "rsvp" | "guestbook"; attendance: "yes" | "no" | null; created_at: string };
export type DashboardData = {
  available: boolean; totalRsvps: number | null; attending: number | null; declined: number | null;
  guestbookMessages: number | null; draftChanges: number | null; publishedAt: string | null; recent: Submission[];
};
function serviceConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}
async function readCount(url: string, key: string, query: string): Promise<number | null> {
  try {
    const response = await fetch(`${url}/rest/v1/${query}`, { method: "HEAD", headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "count=exact", Range: "0-0" }, cache: "no-store" });
    if (!response.ok) return null;
    const total = response.headers.get("content-range")?.split("/")[1];
    return total && total !== "*" ? Number(total) : null;
  } catch { return null; }
}
export async function getDashboardData(): Promise<DashboardData> {
  const config = serviceConfig();
  if (!config) return { available: false, totalRsvps: null, attending: null, declined: null, guestbookMessages: null, draftChanges: null, publishedAt: null, recent: [] };
  const { url, key } = config;
  try {
    const [totalRsvps, attending, declined, guestbookMessages, draftChanges, publishedResponse, recentResponse] = await Promise.all([
      readCount(url, key, "wedding_submissions?select=id&type=eq.rsvp"),
      readCount(url, key, "wedding_submissions?select=id&type=eq.rsvp&attendance=eq.yes"),
      readCount(url, key, "wedding_submissions?select=id&type=eq.rsvp&attendance=eq.no"),
      readCount(url, key, "wedding_submissions?select=id&type=eq.guestbook"),
      readCount(url, key, "cms_content_revisions?select=id&published_at=is.null"),
      fetch(`${url}/rest/v1/cms_publishing_metadata?select=published_at&id=eq.true&limit=1`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" }),
      fetch(`${url}/rest/v1/wedding_submissions?select=id,type,attendance,created_at&order=created_at.desc&limit=6`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" })
    ]);
    const publishedRows = publishedResponse.ok ? await publishedResponse.json() as Array<{ published_at: string | null }> : [];
    const recent = recentResponse.ok ? await recentResponse.json() as Submission[] : [];
    return { available: [totalRsvps, attending, declined, guestbookMessages].some(value => value !== null), totalRsvps, attending, declined, guestbookMessages, draftChanges, publishedAt: publishedRows[0]?.published_at ?? null, recent };
  } catch { return { available: false, totalRsvps: null, attending: null, declined: null, guestbookMessages: null, draftChanges: null, publishedAt: null, recent: [] }; }
}
