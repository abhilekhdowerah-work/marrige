import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const rsvpSchema = z.object({
  type: z.literal("rsvp"),
  name: z.string().trim().min(2).max(80),
  email: z.email().max(254),
  phone: z.string().trim().min(7).max(20).regex(/^[+0-9() -]+$/),
  attendance: z.enum(["yes", "no"]),
  attendees: z.coerce.number().int().min(1).max(6),
  dietary: z.enum(["none", "vegetarian", "vegan", "other"]),
  message: z.string().max(1000).optional().default("")
});
const guestbookSchema = z.object({
  type: z.literal("guestbook"),
  name: z.string().trim().min(2).max(80),
  message: z.string().trim().min(2).max(500)
});
type Entry = { id: string; type: "rsvp" | "guestbook"; created_at: string; name: string; message: string; moderation_status?: "pending" | "approved" | "rejected" | "not_applicable" };
const memory = globalThis as typeof globalThis & { __weddingSubmissions?: Entry[] };
memory.__weddingSubmissions ??= [];

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}
function unavailable() {
  return NextResponse.json({ error: "SUBMISSION_STORAGE_UNAVAILABLE" }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
function supabaseHeaders(key: string, prefer?: string) {
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) };
}

export async function GET() {
  const config = supabaseConfig();
  if (!config) {
    if (process.env.NODE_ENV === "production") return unavailable();
    const entries = (memory.__weddingSubmissions ?? []).filter((entry) => entry.type === "guestbook" && entry.moderation_status === "approved").map(({ id, name, message, created_at }) => ({ id, name, message, createdAt: created_at }));
    return NextResponse.json({ entries, storage: "development-memory", persistent: false }, { headers: { "Cache-Control": "no-store" } });
  }
  try {
    const response = await fetch(`${config.url}/rest/v1/wedding_submissions?select=id,name,message,created_at&type=eq.guestbook&moderation_status=eq.approved&order=created_at.desc&limit=50`, {
      headers: supabaseHeaders(config.key), cache: "no-store"
    });
    if (!response.ok) return unavailable();
    const entries = (await response.json() as Array<{ id: string; name: string; message: string; created_at: string }>).map(({ id, name, message, created_at }) => ({ id, name, message, createdAt: created_at }));
    return NextResponse.json({ entries, storage: "supabase", persistent: true }, { headers: { "Cache-Control": "no-store" } });
  } catch { return unavailable(); }
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (origin && host && new URL(origin).host !== host) {
      return NextResponse.json({ error: "INVALID_ORIGIN" }, { status: 403 });
    }
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 12_000) return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
    const body: unknown = await request.json();
    const isRsvp = typeof body === "object" && body !== null && "type" in body && body.type === "rsvp";
    const parsed = isRsvp ? rsvpSchema.safeParse(body) : guestbookSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "INVALID_SUBMISSION" }, { status: 400 });
    const data = parsed.data;
    const config = supabaseConfig();
    if (!config) {
      if (process.env.NODE_ENV === "production") return unavailable();
      const entry: Entry = { id: crypto.randomUUID(), type: data.type, created_at: new Date().toISOString(), name: data.name, message: data.message, moderation_status: data.type === "guestbook" ? "pending" : "not_applicable" };
      memory.__weddingSubmissions!.push(entry);
      return NextResponse.json({ ok: true, storage: "development-memory", persistent: false }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
    const response = await fetch(`${config.url}/rest/v1/wedding_submissions`, {
      method: "POST", headers: supabaseHeaders(config.key, "return=minimal"),
      body: JSON.stringify({ ...data, moderation_status: data.type === "guestbook" ? "pending" : "not_applicable", created_at: new Date().toISOString() }), cache: "no-store"
    });
    if (!response.ok) return unavailable();
    return NextResponse.json({ ok: true, storage: "supabase", persistent: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "INVALID_SUBMISSION" }, { status: 400, headers: { "Cache-Control": "no-store" } }); }
}
