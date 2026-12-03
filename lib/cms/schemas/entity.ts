import { z } from "zod";
import { CMS_LOCALES } from "@/lib/cms/types";

const jsonValue = z.unknown();
const uuid = z.uuid();
const locale = z.enum(CMS_LOCALES);
const stringValue = z.string().trim().max(10000);
const integer = z.number().int().min(-100000).max(100000);
const bool = z.boolean();

export const cmsEntitySchemas = {
  settings: z.object({ setting_key: stringValue.min(1).max(120), draft_value: jsonValue.optional() }).strict(),
  "setting-translations": z.object({ setting_id: uuid, locale, draft_value: jsonValue.optional() }).strict(),
  pages: z.object({ slug: stringValue.min(1).max(160), draft_slug: stringValue.min(1).max(160).optional(), draft_sort_order: integer.optional(), draft_is_enabled: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  "page-translations": z.object({ page_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  events: z.object({ event_key: stringValue.min(1).max(120), draft_event_date: z.iso.datetime().nullable().optional(), draft_timezone: stringValue.max(80).optional(), draft_venue: stringValue.max(240).nullable().optional(), draft_address: stringValue.max(1000).nullable().optional(), draft_map_url: z.url().max(2000).nullable().optional(), draft_image_asset_id: uuid.nullable().optional(), draft_sort_order: integer.optional(), draft_is_enabled: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  "event-translations": z.object({ event_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  "story-milestones": z.object({ draft_milestone_date: z.iso.date().nullable().optional(), draft_image_asset_id: uuid.nullable().optional(), draft_sort_order: integer.optional(), draft_is_enabled: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  "story-milestone-translations": z.object({ milestone_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  families: z.object({ side: z.enum(["bride", "groom"]), draft_side: z.enum(["bride", "groom"]).optional(), draft_relationship: stringValue.max(120).nullable().optional(), draft_image_asset_id: uuid.nullable().optional(), draft_sort_order: integer.optional(), draft_is_enabled: bool.optional(), draft_name: stringValue.max(200).nullable().optional() }).strict(),
  "family-translations": z.object({ family_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  "media-assets": z.object({ bucket: stringValue.min(1).max(100), object_path: stringValue.min(1).max(1000), title: stringValue.max(240).nullable().optional(), alt_text: stringValue.max(500).nullable().optional(), mime_type: stringValue.min(1).max(120), byte_size: z.number().int().positive().max(100000000), width: z.number().int().positive().nullable().optional(), height: z.number().int().positive().nullable().optional(), is_public: bool.optional() }).strict(),
  "gallery-items": z.object({ media_asset_id: uuid.nullable().optional(), legacy_image_path: stringValue.max(1000).nullable().optional(), draft_media_asset_id: uuid.nullable().optional(), draft_legacy_image_path: stringValue.max(1000).nullable().optional(), draft_album: stringValue.min(1).max(120).optional(), draft_sort_order: integer.optional(), draft_is_enabled: bool.optional(), draft_caption: jsonValue.optional(), draft_alt_text: jsonValue.optional() }).strict(),
  themes: z.object({ theme_id: stringValue.min(1).max(120), draft_is_enabled: bool.optional(), draft_is_default: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  games: z.object({ game_id: stringValue.min(1).max(120), draft_is_enabled: bool.optional(), draft_sort_order: integer.optional(), draft_config: jsonValue.optional() }).strict()
} as const;

const cmsPatchSchemas = {
  settings: cmsEntitySchemas.settings.omit({ setting_key: true }),
  "setting-translations": cmsEntitySchemas["setting-translations"].omit({ setting_id: true, locale: true }),
  pages: cmsEntitySchemas.pages.omit({ slug: true }),
  "page-translations": cmsEntitySchemas["page-translations"].omit({ page_id: true, locale: true }),
  events: cmsEntitySchemas.events.omit({ event_key: true }),
  "event-translations": cmsEntitySchemas["event-translations"].omit({ event_id: true, locale: true }),
  "story-milestones": cmsEntitySchemas["story-milestones"],
  "story-milestone-translations": cmsEntitySchemas["story-milestone-translations"].omit({ milestone_id: true, locale: true }),
  families: cmsEntitySchemas.families.omit({ side: true }),
  "family-translations": cmsEntitySchemas["family-translations"].omit({ family_id: true, locale: true }),
  "media-assets": cmsEntitySchemas["media-assets"].omit({ bucket: true, object_path: true }),
  "gallery-items": z.object({ draft_media_asset_id: uuid.nullable().optional(), draft_legacy_image_path: stringValue.max(1000).nullable().optional(), draft_album: stringValue.min(1).max(120).optional(), draft_sort_order: integer.optional(), draft_is_enabled: bool.optional(), draft_caption: jsonValue.optional(), draft_alt_text: jsonValue.optional() }).strict(),
  themes: cmsEntitySchemas.themes.omit({ theme_id: true }),
  games: cmsEntitySchemas.games.omit({ game_id: true })
} as const;

export type WritableCmsEntity = keyof typeof cmsEntitySchemas;
export function validateCmsPayload(entity: WritableCmsEntity, payload: unknown) {
  const result = cmsEntitySchemas[entity].safeParse(payload);
  if (!result.success || entity !== "gallery-items") return result;
  const value = result.data as { media_asset_id?: string | null; legacy_image_path?: string | null; draft_media_asset_id?: string | null; draft_legacy_image_path?: string | null };
  if (value.media_asset_id != null || value.legacy_image_path != null || value.draft_media_asset_id != null || value.draft_legacy_image_path != null) return result;
  return { success: false as const, error: new z.ZodError([{ code: "custom", path: [], message: "A media asset or legacy image path is required" }]) };
}
export function validateCmsPatchPayload(entity: WritableCmsEntity, payload: unknown) {
  return cmsPatchSchemas[entity].partial().strict().safeParse(payload);
}
