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
  pages: z.object({ slug: stringValue.min(1).max(160), sort_order: integer.optional(), is_enabled: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  "page-translations": z.object({ page_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  events: z.object({ event_key: stringValue.min(1).max(120), event_date: z.iso.datetime().nullable().optional(), timezone: stringValue.max(80).optional(), venue: stringValue.max(240).nullable().optional(), address: stringValue.max(1000).nullable().optional(), map_url: z.url().max(2000).nullable().optional(), image_asset_id: uuid.nullable().optional(), sort_order: integer.optional(), is_enabled: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  "event-translations": z.object({ event_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  "story-milestones": z.object({ milestone_date: z.iso.date().nullable().optional(), image_asset_id: uuid.nullable().optional(), sort_order: integer.optional(), is_enabled: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  "story-milestone-translations": z.object({ milestone_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  families: z.object({ side: z.enum(["bride", "groom"]), relationship: stringValue.max(120).nullable().optional(), image_asset_id: uuid.nullable().optional(), sort_order: integer.optional(), is_enabled: bool.optional(), draft_name: stringValue.max(200).nullable().optional() }).strict(),
  "family-translations": z.object({ family_id: uuid, locale, draft_content: jsonValue.optional() }).strict(),
  "media-assets": z.object({ bucket: stringValue.min(1).max(100), object_path: stringValue.min(1).max(1000), title: stringValue.max(240).nullable().optional(), alt_text: stringValue.max(500).nullable().optional(), mime_type: stringValue.min(1).max(120), byte_size: z.number().int().positive().max(100_000_000), width: z.number().int().positive().nullable().optional(), height: z.number().int().positive().nullable().optional(), is_public: bool.optional() }).strict(),
  "gallery-items": z.object({ media_asset_id: uuid.nullable().optional(), legacy_image_path: stringValue.max(1000).nullable().optional(), album: stringValue.min(1).max(120).optional(), sort_order: integer.optional(), is_enabled: bool.optional(), draft_caption: jsonValue.optional(), draft_alt_text: jsonValue.optional() }).strict(),
  themes: z.object({ theme_id: stringValue.min(1).max(120), is_enabled: bool.optional(), is_default: bool.optional(), draft_config: jsonValue.optional() }).strict(),
  games: z.object({ game_id: stringValue.min(1).max(120), is_enabled: bool.optional(), sort_order: integer.optional(), draft_config: jsonValue.optional() }).strict()
} as const;

export type WritableCmsEntity = keyof typeof cmsEntitySchemas;
export function validateCmsPayload(entity: WritableCmsEntity, payload: unknown) {
  return cmsEntitySchemas[entity].safeParse(payload);
}
export function validateCmsPatchPayload(entity: WritableCmsEntity, payload: unknown) {
  return cmsEntitySchemas[entity].partial().strict().safeParse(payload);
}
