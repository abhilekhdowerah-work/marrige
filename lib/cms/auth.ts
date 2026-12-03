import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "marrige_cms_session";
const MAX_AGE_SECONDS = 60 * 60;

type SupabaseUser = { id: string; email?: string };

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY;
  const adminId = process.env.CMS_ADMIN_USER_ID;
  return url && key && adminId ? { url, key, adminId } : null;
}

export async function getAdminSession(): Promise<SupabaseUser | null> {
  const settings = config();
  if (!settings) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const response = await fetch(`${settings.url}/auth/v1/user`, {
      headers: { apikey: settings.key, Authorization: `Bearer ${token}` },
      cache: "no-store"
    });
    if (!response.ok) return null;
    const user = (await response.json()) as SupabaseUser;
    return user.id === settings.adminId ? user : null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SupabaseUser> {
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  return user;
}

export const adminSessionCookie = {
  name: COOKIE_NAME,
  maxAge: MAX_AGE_SECONDS
};

export function getAuthConfig() {
  return config();
}
