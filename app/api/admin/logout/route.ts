import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminSessionCookie, getAuthConfig } from "@/lib/cms/auth";

export async function POST() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(adminSessionCookie.name)?.value;
  const config = getAuthConfig();
  if (accessToken && config) {
    try {
      await fetch(`${config.url}/auth/v1/logout`, {
        method: "POST",
        headers: { apikey: config.key, Authorization: `Bearer ${accessToken}` },
        cache: "no-store"
      });
    } catch { /* Local cookie revocation still proceeds if Supabase is unavailable. */ }
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminSessionCookie.name, "", adminSessionCookie.options(0));
  response.cookies.set(adminSessionCookie.refreshName, "", adminSessionCookie.options(0));
  return response;
}
