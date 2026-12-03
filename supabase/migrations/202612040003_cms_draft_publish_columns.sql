-- Add draft/published counterparts for structural content fields that were shared in the original foundation schema.
-- Existing rows are backfilled from their current values so the current published presentation is preserved.
-- New CMS records keep published_* columns NULL until a future explicit publish operation.

alter table public.cms_pages add column if not exists draft_slug text;
alter table public.cms_pages add column if not exists published_slug text;
alter table public.cms_pages add column if not exists draft_sort_order integer;
alter table public.cms_pages add column if not exists published_sort_order integer;
alter table public.cms_pages add column if not exists draft_is_enabled boolean;
alter table public.cms_pages add column if not exists published_is_enabled boolean;
update public.cms_pages set draft_slug = coalesce(draft_slug, slug), published_slug = coalesce(published_slug, slug), draft_sort_order = coalesce(draft_sort_order, sort_order), published_sort_order = coalesce(published_sort_order, sort_order), draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled);

alter table public.cms_events add column if not exists draft_event_date timestamptz;
alter table public.cms_events add column if not exists published_event_date timestamptz;
alter table public.cms_events add column if not exists draft_timezone text;
alter table public.cms_events add column if not exists published_timezone text;
alter table public.cms_events add column if not exists draft_venue text;
alter table public.cms_events add column if not exists published_venue text;
alter table public.cms_events add column if not exists draft_address text;
alter table public.cms_events add column if not exists published_address text;
alter table public.cms_events add column if not exists draft_map_url text;
alter table public.cms_events add column if not exists published_map_url text;
alter table public.cms_events add column if not exists draft_image_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_events add column if not exists published_image_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_events add column if not exists draft_sort_order integer;
alter table public.cms_events add column if not exists published_sort_order integer;
alter table public.cms_events add column if not exists draft_is_enabled boolean;
alter table public.cms_events add column if not exists published_is_enabled boolean;
update public.cms_events set draft_event_date = coalesce(draft_event_date, event_date), published_event_date = coalesce(published_event_date, event_date), draft_timezone = coalesce(draft_timezone, timezone), published_timezone = coalesce(published_timezone, timezone), draft_venue = coalesce(draft_venue, venue), published_venue = coalesce(published_venue, venue), draft_address = coalesce(draft_address, address), published_address = coalesce(published_address, address), draft_map_url = coalesce(draft_map_url, map_url), published_map_url = coalesce(published_map_url, map_url), draft_image_asset_id = coalesce(draft_image_asset_id, image_asset_id), published_image_asset_id = coalesce(published_image_asset_id, image_asset_id), draft_sort_order = coalesce(draft_sort_order, sort_order), published_sort_order = coalesce(published_sort_order, sort_order), draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled);

alter table public.cms_story_milestones add column if not exists draft_milestone_date date;
alter table public.cms_story_milestones add column if not exists published_milestone_date date;
alter table public.cms_story_milestones add column if not exists draft_image_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_story_milestones add column if not exists published_image_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_story_milestones add column if not exists draft_sort_order integer;
alter table public.cms_story_milestones add column if not exists published_sort_order integer;
alter table public.cms_story_milestones add column if not exists draft_is_enabled boolean;
alter table public.cms_story_milestones add column if not exists published_is_enabled boolean;
update public.cms_story_milestones set draft_milestone_date = coalesce(draft_milestone_date, milestone_date), published_milestone_date = coalesce(published_milestone_date, milestone_date), draft_image_asset_id = coalesce(draft_image_asset_id, image_asset_id), published_image_asset_id = coalesce(published_image_asset_id, image_asset_id), draft_sort_order = coalesce(draft_sort_order, sort_order), published_sort_order = coalesce(published_sort_order, sort_order), draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled);

alter table public.cms_families add column if not exists draft_side text;
alter table public.cms_families add column if not exists published_side text;
alter table public.cms_families add column if not exists draft_relationship text;
alter table public.cms_families add column if not exists published_relationship text;
alter table public.cms_families add column if not exists draft_image_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_families add column if not exists published_image_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_families add column if not exists draft_sort_order integer;
alter table public.cms_families add column if not exists published_sort_order integer;
alter table public.cms_families add column if not exists draft_is_enabled boolean;
alter table public.cms_families add column if not exists published_is_enabled boolean;
update public.cms_families set draft_side = coalesce(draft_side, side), published_side = coalesce(published_side, side), draft_relationship = coalesce(draft_relationship, relationship), published_relationship = coalesce(published_relationship, relationship), draft_image_asset_id = coalesce(draft_image_asset_id, image_asset_id), published_image_asset_id = coalesce(published_image_asset_id, image_asset_id), draft_sort_order = coalesce(draft_sort_order, sort_order), published_sort_order = coalesce(published_sort_order, sort_order), draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled), published_name = coalesce(published_name, draft_name);

alter table public.cms_gallery_items add column if not exists draft_media_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_gallery_items add column if not exists published_media_asset_id uuid references public.cms_media_assets(id) on delete set null;
alter table public.cms_gallery_items add column if not exists draft_legacy_image_path text;
alter table public.cms_gallery_items add column if not exists published_legacy_image_path text;
alter table public.cms_gallery_items add column if not exists draft_album text;
alter table public.cms_gallery_items add column if not exists published_album text;
alter table public.cms_gallery_items add column if not exists draft_sort_order integer;
alter table public.cms_gallery_items add column if not exists published_sort_order integer;
alter table public.cms_gallery_items add column if not exists draft_is_enabled boolean;
alter table public.cms_gallery_items add column if not exists published_is_enabled boolean;
update public.cms_gallery_items set draft_media_asset_id = coalesce(draft_media_asset_id, media_asset_id), published_media_asset_id = coalesce(published_media_asset_id, media_asset_id), draft_legacy_image_path = coalesce(draft_legacy_image_path, legacy_image_path), published_legacy_image_path = coalesce(published_legacy_image_path, legacy_image_path), draft_album = coalesce(draft_album, album), published_album = coalesce(published_album, album), draft_sort_order = coalesce(draft_sort_order, sort_order), published_sort_order = coalesce(published_sort_order, sort_order), draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled);

alter table public.cms_theme_settings add column if not exists draft_is_enabled boolean;
alter table public.cms_theme_settings add column if not exists published_is_enabled boolean;
alter table public.cms_theme_settings add column if not exists draft_is_default boolean;
alter table public.cms_theme_settings add column if not exists published_is_default boolean;
update public.cms_theme_settings set draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled), draft_is_default = coalesce(draft_is_default, is_default), published_is_default = coalesce(published_is_default, is_default);

alter table public.cms_game_settings add column if not exists draft_is_enabled boolean;
alter table public.cms_game_settings add column if not exists published_is_enabled boolean;
alter table public.cms_game_settings add column if not exists draft_sort_order integer;
alter table public.cms_game_settings add column if not exists published_sort_order integer;
update public.cms_game_settings set draft_is_enabled = coalesce(draft_is_enabled, is_enabled), published_is_enabled = coalesce(published_is_enabled, is_enabled), draft_sort_order = coalesce(draft_sort_order, sort_order), published_sort_order = coalesce(published_sort_order, sort_order);

create index if not exists cms_pages_draft_sort_idx on public.cms_pages(draft_sort_order);
create index if not exists cms_events_draft_sort_idx on public.cms_events(draft_sort_order);
create index if not exists cms_story_milestones_draft_sort_idx on public.cms_story_milestones(draft_sort_order);
create index if not exists cms_families_draft_sort_idx on public.cms_families(side, draft_sort_order);
create index if not exists cms_gallery_items_draft_sort_idx on public.cms_gallery_items(album, draft_sort_order);
create index if not exists cms_game_settings_draft_sort_idx on public.cms_game_settings(draft_sort_order);
create unique index if not exists cms_single_draft_default_theme on public.cms_theme_settings(draft_is_default) where draft_is_default is true;
create unique index if not exists cms_single_published_default_theme on public.cms_theme_settings(published_is_default) where published_is_default is true;
