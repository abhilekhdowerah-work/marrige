import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/cms/auth";

export async function POST() {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}