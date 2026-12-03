import { NextResponse } from "next/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/cms/auth";
import { isWritableCmsEntity } from "@/lib/cms/services/content";
import { cmsRequest } from "@/lib/cms/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ entity: string; id: string }> };
const paramsSchema = z.object({ entity: z.string(), id: z.uuid() });

export async function POST(request: Request, context: Context) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return NextResponse.json({ error: "INVALID_ORIGIN" }, { status: 403 });
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const params = paramsSchema.safeParse(await context.params);
  if (!params.success || !isWritableCmsEntity(params.data.entity)) return NextResponse.json({ error: "INVALID_ENTITY_OR_ID" }, { status: 400 });
  try {
    const result = await cmsRequest<Record<string, unknown>>("rpc/cms_publish_entity", {
      method: "POST",
      body: JSON.stringify({ p_entity_type: params.data.entity, p_entity_id: params.data.id })
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ data: result }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: "PUBLISH_FAILED", message: error instanceof Error ? error.message : "Publishing failed" }, { status: 400 });
  }
}
