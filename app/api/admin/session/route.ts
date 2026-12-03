import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/cms/auth";

export async function GET(request: Request) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.redirect(new URL("/admin/login", request.url));
  const requested = new URL(request.url).searchParams.get("next") ?? "/admin/dashboard";
  const next = requested.startsWith("/admin/") && !requested.startsWith("//") ? requested : "/admin/dashboard";
  return NextResponse.redirect(new URL(next, request.url));
}

export async function POST() {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
