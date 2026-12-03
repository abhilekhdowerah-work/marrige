import { NextResponse } from "next/server";
import { z } from "zod";
import { adminSessionCookie, getAuthConfig } from "@/lib/cms/auth";

export const runtime = "nodejs";
const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(256)
});

export async function POST(request: Request) {
  const config = getAuthConfig();
  if (!config) {
    return NextResponse.json({ error: "CMS_AUTH_NOT_CONFIGURED" }, { status: 503 });
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "INVALID_ORIGIN" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 400 });

  try {
    const response = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: config.key, "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
      cache: "no-store"
    });
    if (!response.ok) return NextResponse.json({ error: "INVALID_CREDENTIALS" }, { status: 401 });

    const session = (await response.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: { id?: string };
    };
    if (!session.access_token || !session.refresh_token || session.user?.id !== config.adminId) {
      return NextResponse.json({ error: "ADMIN_ACCESS_DENIED" }, { status: 403 });
    }

    const result = NextResponse.json({ ok: true });
    result.cookies.set(adminSessionCookie.name, session.access_token, adminSessionCookie.options(Math.min(session.expires_in ?? adminSessionCookie.maxAge, adminSessionCookie.maxAge)));
    result.cookies.set(adminSessionCookie.refreshName, session.refresh_token, adminSessionCookie.options(adminSessionCookie.refreshMaxAge));
    return result;
  } catch {
    return NextResponse.json({ error: "AUTH_SERVICE_UNAVAILABLE" }, { status: 503 });
  }
}
