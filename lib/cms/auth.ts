import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "marrige_cms_session";
const REFRESH_COOKIE_NAME = "marrige_cms_refresh";
const MAX_AGE_SECONDS = 60 * 60;
const REFRESH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

type SupabaseUser = { id: string; email?: string };
type SupabaseSession = { access_token?: string; refresh_token?: string; expires_in?: number; user?: SupabaseUser };

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY;
  const adminId = process.env.CMS_ADMIN_USER_ID;
  return url && key && adminId ? { url, key, adminId } : null;
}
function cookieOptions(maxAge: number) {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge };
}
async function verifyToken(url: string, key: string, token: string): Promise<SupabaseUser | null> {
  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${token}` }, cache: "no-store"
    });
    if (!response.ok) return null;
    return await response.json() as SupabaseUser;
  } catch { return null; }
}

export async function getAdminSession(): Promise<SupabaseUser | null> {
  const settings = config();
  if (!settings) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const user = await verifyToken(settings.url, settings.key, token);
  return user?.id === settings.adminId ? user : null;
}

/** Refreshes an expired access token in a Route Handler and persists both rotated cookies. */
export async function refreshAdminSession(): Promise<SupabaseUser | null> {
  const settings = config();
  if (!settings) return null;
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken) return null;
  try {
    const response = await fetch(`${settings.url}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { apikey: settings.key, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }), cache: "no-store"
    });
    if (!response.ok) return null;
    const session = await response.json() as SupabaseSession;
    if (!session.access_token || !session.refresh_token || session.user?.id !== settings.adminId) return null;
    cookieStore.set(COOKIE_NAME, session.access_token, cookieOptions(Math.min(session.expires_in ?? MAX_AGE_SECONDS, MAX_AGE_SECONDS)));
    cookieStore.set(REFRESH_COOKIE_NAME, session.refresh_token, cookieOptions(REFRESH_MAX_AGE_SECONDS));
    return session.user;
  } catch { return null; }
}

export async function requireAdminApi(): Promise<SupabaseUser | null> {
  return (await getAdminSession()) ?? (await refreshAdminSession());
}

export async function requireAdmin(): Promise<SupabaseUser> {
  const user = await getAdminSession();
  if (!user) redirect("/api/admin/session?next=/admin/dashboard");
  return user;
}

export const adminSessionCookie = {
  name: COOKIE_NAME,
  refreshName: REFRESH_COOKIE_NAME,
  maxAge: MAX_AGE_SECONDS,
  refreshMaxAge: REFRESH_MAX_AGE_SECONDS,
  options: cookieOptions
};

export function getAuthConfig() { return config(); }
