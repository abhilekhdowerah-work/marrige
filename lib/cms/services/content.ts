import "server-only";
import { cmsRequest, cmsSelect } from "@/lib/cms/supabase";
import type { CmsEntityDefinition, CmsEntityKey, CmsRecord } from "@/lib/cms/types";
import type { WritableCmsEntity } from "@/lib/cms/schemas/entity";

export const CMS_ENTITIES: Record<CmsEntityKey, CmsEntityDefinition> = {
  settings: { table: "cms_wedding_settings", writable: ["draft_value"], requiredOnCreate: ["setting_key"] },
  "setting-translations": { table: "cms_setting_translations", writable: ["draft_value"], requiredOnCreate: ["setting_id", "locale"] },
  pages: { table: "cms_pages", writable: ["draft_slug", "draft_sort_order", "draft_is_enabled", "draft_config"], requiredOnCreate: ["slug"], orderBy: "draft_sort_order.asc" },
  "page-translations": { table: "cms_page_translations", writable: ["draft_content"], requiredOnCreate: ["page_id", "locale"] },
  events: { table: "cms_events", writable: ["draft_event_date", "draft_timezone", "draft_venue", "draft_address", "draft_map_url", "draft_image_asset_id", "draft_sort_order", "draft_is_enabled", "draft_config"], requiredOnCreate: ["event_key"], orderBy: "draft_sort_order.asc" },
  "event-translations": { table: "cms_event_translations", writable: ["draft_content"], requiredOnCreate: ["event_id", "locale"] },
  "story-milestones": { table: "cms_story_milestones", writable: ["draft_milestone_date", "draft_image_asset_id", "draft_sort_order", "draft_is_enabled", "draft_config"], requiredOnCreate: [], orderBy: "draft_sort_order.asc" },
  "story-milestone-translations": { table: "cms_story_milestone_translations", writable: ["draft_content"], requiredOnCreate: ["milestone_id", "locale"] },
  families: { table: "cms_families", writable: ["draft_side", "draft_relationship", "draft_image_asset_id", "draft_sort_order", "draft_is_enabled", "draft_name"], requiredOnCreate: ["side"], orderBy: "draft_sort_order.asc" },
  "family-translations": { table: "cms_family_translations", writable: ["draft_content"], requiredOnCreate: ["family_id", "locale"] },
  "media-assets": { table: "cms_media_assets", writable: ["title", "alt_text", "mime_type", "byte_size", "width", "height", "is_public"], requiredOnCreate: ["bucket", "object_path", "mime_type", "byte_size"] },
  "gallery-items": { table: "cms_gallery_items", writable: ["draft_media_asset_id", "draft_legacy_image_path", "draft_album", "draft_sort_order", "draft_is_enabled", "draft_caption", "draft_alt_text"], requiredOnCreate: [], orderBy: "draft_sort_order.asc" },
  themes: { table: "cms_theme_settings", writable: ["draft_is_enabled", "draft_is_default", "draft_config"], requiredOnCreate: ["theme_id"] },
  games: { table: "cms_game_settings", writable: ["draft_is_enabled", "draft_sort_order", "draft_config"], requiredOnCreate: ["game_id"], orderBy: "draft_sort_order.asc" },
  revisions: { table: "cms_content_revisions", writable: [], requiredOnCreate: [], readOnly: true, orderBy: "created_at.desc" },
  publishing: { table: "cms_publishing_metadata", writable: [], requiredOnCreate: [], readOnly: true }
};
const writableEntities = Object.keys(CMS_ENTITIES).filter(key => !CMS_ENTITIES[key as CmsEntityKey].readOnly) as WritableCmsEntity[];
export function isCmsEntity(value: string): value is CmsEntityKey {
  return Object.prototype.hasOwnProperty.call(CMS_ENTITIES, value);
}
export function isWritableCmsEntity(value: string): value is WritableCmsEntity {
  return writableEntities.includes(value as WritableCmsEntity);
}

function prepareCreate(entity: WritableCmsEntity, input: CmsRecord): CmsRecord {
  const data = { ...input };
  if (entity === "pages") {
    data.draft_slug ??= data.slug;
    data.draft_sort_order ??= 0;
    data.draft_is_enabled ??= true;
  } else if (entity === "events") {
    data.draft_timezone ??= "Asia/Kolkata";
    data.draft_sort_order ??= 0;
    data.draft_is_enabled ??= true;
  } else if (entity === "story-milestones") {
    data.draft_sort_order ??= 0;
    data.draft_is_enabled ??= true;
  } else if (entity === "families") {
    data.draft_side ??= data.side;
    data.draft_sort_order ??= 0;
    data.draft_is_enabled ??= true;
  } else if (entity === "gallery-items") {
    data.media_asset_id ??= data.draft_media_asset_id;
    data.legacy_image_path ??= data.draft_legacy_image_path;
    data.draft_media_asset_id ??= data.media_asset_id;
    data.draft_legacy_image_path ??= data.legacy_image_path;
    data.draft_album ??= "couple";
    data.draft_sort_order ??= 0;
    data.draft_is_enabled ??= true;
  } else if (entity === "themes") {
    data.draft_is_enabled ??= true;
    data.draft_is_default ??= false;
  } else if (entity === "games") {
    data.draft_is_enabled ??= true;
    data.draft_sort_order ??= 0;
  }
  return data;
}

export async function listCmsRecords(entity: CmsEntityKey, limit = 100) {
  const definition = CMS_ENTITIES[entity];
  const order = definition.orderBy ? `&order=${definition.orderBy}` : "";
  return cmsRequest<CmsRecord[]>(cmsSelect(definition.table, `select=*&limit=${Math.min(Math.max(limit, 1), 200)}${order}`));
}
async function recordRevision(entity: WritableCmsEntity, record: CmsRecord, adminId: string, summary: string) {
  if (typeof record.id !== "string") return;
  const latest = await cmsRequest<Array<{ revision_number: number }>>(cmsSelect("cms_content_revisions", `select=revision_number&entity_type=eq.${encodeURIComponent(entity)}&entity_id=eq.${encodeURIComponent(record.id)}&order=revision_number.desc&limit=1`));
  const revisionNumber = (latest[0]?.revision_number ?? 0) + 1;
  await cmsRequest<void>(cmsSelect("cms_content_revisions", "select=id"), {
    method: "POST", headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ entity_type: entity, entity_id: record.id, revision_number: revisionNumber, change_summary: summary, snapshot: record, created_by: adminId })
  });
}
export async function createCmsRecord(entity: WritableCmsEntity, input: CmsRecord, adminId: string) {
  const definition = CMS_ENTITIES[entity];
  const rows = await cmsRequest<CmsRecord[]>(cmsSelect(definition.table, "select=*"), {
    method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(prepareCreate(entity, input))
  });
  if (rows[0]) await recordRevision(entity, rows[0], adminId, "Created draft");
  return rows;
}
export async function updateCmsRecord(entity: WritableCmsEntity, id: string, data: CmsRecord, adminId?: string) {
  const definition = CMS_ENTITIES[entity];
  const rows = await cmsRequest<CmsRecord[]>(cmsSelect(definition.table, `select=*&id=eq.${encodeURIComponent(id)}`), {
    method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(data)
  });
  if (rows[0] && adminId) await recordRevision(entity, rows[0], adminId, "Updated draft");
  return rows;
}
export async function deleteCmsRecord(entity: WritableCmsEntity, id: string, adminId: string) {
  const definition = CMS_ENTITIES[entity];
  const existing = await cmsRequest<CmsRecord[]>(cmsSelect(definition.table, `select=*&id=eq.${encodeURIComponent(id)}`));
  if (!existing[0]) return [];
  await recordRevision(entity, existing[0], adminId, "Deleted draft");
  return cmsRequest<CmsRecord[]>(cmsSelect(definition.table, `select=*&id=eq.${encodeURIComponent(id)}`), {
    method: "DELETE", headers: { Prefer: "return=representation" }
  });
}
export async function reorderCmsRecords(entity: WritableCmsEntity, ids: string[], adminId: string) {
  const definition = CMS_ENTITIES[entity];
  if (!definition.writable.includes("draft_sort_order")) throw new Error("This content type cannot be reordered");
  for (const [index, id] of ids.entries()) await updateCmsRecord(entity, id, { draft_sort_order: index }, adminId);
}
