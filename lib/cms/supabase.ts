import "server-only";
import { cookies } from "next/headers";
import { requireAdminApi } from "@/lib/cms/auth";

const ACCESS_COOKIE = "marrige_cms_session";
function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}
export class CmsDatabaseError extends Error {
  constructor(message: string, readonly status = 500, readonly code = "CMS_DATABASE_ERROR") { super(message); }
}
export async function cmsRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const admin = await requireAdminApi();
  if (!admin) throw new CmsDatabaseError("Administrator session required", 401, "UNAUTHORIZED");
  const settings = config();
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!settings || !token) throw new CmsDatabaseError("Supabase CMS is not configured", 503, "CMS_NOT_CONFIGURED");
  const headers = new Headers(init.headers);
  headers.set("apikey", settings.key);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");
  const response = await fetch(`${settings.url}/rest/v1/${path}`, { ...init, headers, cache: "no-store" });
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new CmsDatabaseError(body.slice(0, 500) || "Supabase request failed", response.status, "SUPABASE_REQUEST_FAILED");
  }
  if (response.status === 204) return undefined as T;
  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}
export function cmsSelect(table: string, query = "select=*") { return `${table}?${query}`; }
