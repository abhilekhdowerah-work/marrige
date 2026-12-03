import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/cms/auth";
import { validateCmsPatchPayload, validateCmsPayload } from "@/lib/cms/schemas/entity";
import { CmsDatabaseError } from "@/lib/cms/supabase";
import { createCmsRecord, deleteCmsRecord, isCmsEntity, isWritableCmsEntity, listCmsRecords, reorderCmsRecords, updateCmsRecord } from "@/lib/cms/services/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ entity: string }> };
const idSchema = z.uuid();
const reorderSchema = z.object({ operation: z.literal("reorder"), ids: z.array(idSchema).min(1).max(200) }).strict();

function failure(error: unknown) {
  if (error instanceof CmsDatabaseError) {
    const status = error.status === 401 || error.status === 403 ? error.status : error.status >= 400 && error.status < 500 ? error.status : 502;
    return NextResponse.json({ error: error.code, message: status === 502 ? "The database request could not be completed." : error.message }, { status, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json({ error: "CMS_REQUEST_FAILED", message: error instanceof Error ? error.message : "Unexpected CMS error" }, { status: 400, headers: { "Cache-Control": "no-store" } });
}
async function authorize() { return await requireAdminApi(); }
function rejectInvalidOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return null;
  try { return new URL(origin).host === host ? null : NextResponse.json({ error: "INVALID_ORIGIN" }, { status: 403 }); }
  catch { return NextResponse.json({ error: "INVALID_ORIGIN" }, { status: 403 }); }
}

export async function GET(request: Request, context: Context) {
  const admin = await authorize();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { entity } = await context.params;
  if (!isCmsEntity(entity)) return NextResponse.json({ error: "UNKNOWN_ENTITY" }, { status: 404 });
  try {
    const limit = Number(new URL(request.url).searchParams.get("limit") ?? 100);
    const records = await listCmsRecords(entity, Number.isFinite(limit) ? limit : 100);
    return NextResponse.json({ data: records }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return failure(error); }
}

export async function POST(request: Request, context: Context) {
  const originError = rejectInvalidOrigin(request);
  if (originError) return originError;
  if (Number(request.headers.get("content-length") ?? 0) > 1000000) return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  const admin = await authorize();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { entity } = await context.params;
  if (!isWritableCmsEntity(entity)) return NextResponse.json({ error: "ENTITY_READ_ONLY_OR_UNKNOWN" }, { status: 405 });
  const body: unknown = await request.json().catch(() => null);
  const reorder = reorderSchema.safeParse(body);
  if (reorder.success) {
    try { await reorderCmsRecords(entity, reorder.data.ids, admin.id); return NextResponse.json({ ok: true }); }
    catch (error) { return failure(error); }
  }
  const parsed = validateCmsPayload(entity, body);
  if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.issues }, { status: 400 });
  try {
    const rows = await createCmsRecord(entity, parsed.data as Record<string, unknown>, admin.id);
    return NextResponse.json({ data: rows[0] ?? null }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) { return failure(error); }
}

export async function PATCH(request: Request, context: Context) {
  const originError = rejectInvalidOrigin(request);
  if (originError) return originError;
  if (Number(request.headers.get("content-length") ?? 0) > 1000000) return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  const admin = await authorize();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { entity } = await context.params;
  if (!isWritableCmsEntity(entity)) return NextResponse.json({ error: "ENTITY_READ_ONLY_OR_UNKNOWN" }, { status: 405 });
  const body: unknown = await request.json().catch(() => null);
  const envelope = z.object({ id: idSchema, data: z.record(z.string(), z.unknown()) }).strict().safeParse(body);
  if (!envelope.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: envelope.error.issues }, { status: 400 });
  if (Object.keys(envelope.data.data).length === 0) return NextResponse.json({ error: "EMPTY_UPDATE" }, { status: 400 });
  const parsed = validateCmsPatchPayload(entity, envelope.data.data);
  if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", issues: parsed.error.issues }, { status: 400 });
  try {
    const rows = await updateCmsRecord(entity, envelope.data.id, parsed.data as Record<string, unknown>, admin.id);
    if (!rows.length) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    return NextResponse.json({ data: rows[0] }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return failure(error); }
}

export async function DELETE(request: Request, context: Context) {
  const originError = rejectInvalidOrigin(request);
  if (originError) return originError;
  const admin = await authorize();
  if (!admin) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { entity } = await context.params;
  if (!isWritableCmsEntity(entity)) return NextResponse.json({ error: "ENTITY_READ_ONLY_OR_UNKNOWN" }, { status: 405 });
  const id = new URL(request.url).searchParams.get("id");
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: "INVALID_ID" }, { status: 400 });
  try { const rows = await deleteCmsRecord(entity, id!, admin.id); if (!rows.length) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 }); return NextResponse.json({ ok: true }); }
  catch (error) { return failure(error); }
}