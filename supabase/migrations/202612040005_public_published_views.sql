-- Read-only public projections. Views expose published columns only; private draft columns,
-- admin records, revisions, RSVP submissions and guestbook moderation metadata are excluded.
create or replace view public.cms_public_wedding_settings as
  select setting_key, published_value as value
  from public.cms_wedding_settings
  where published_value is not null;

create or replace view public.cms_public_setting_translations as
  select s.setting_key, t.locale, t.published_value as value
  from public.cms_setting_translations t
  join public.cms_wedding_settings s on s.id = t.setting_id
  where t.published_value is not null;

create or replace view public.cms_public_pages as
  select id, published_slug as slug, published_sort_order as sort_order,
    published_is_enabled as is_enabled, published_config as config
  from public.cms_pages
  where published_slug is not null and published_is_enabled is true;

create or replace view public.cms_public_page_translations as
  select page_id, locale, published_content as content
  from public.cms_page_translations
  where published_content is not null;

create or replace view public.cms_public_events as
  select id, event_key, published_event_date as event_date, published_timezone as timezone,
    published_venue as venue, published_address as address, published_map_url as map_url,
    published_image_asset_id as image_asset_id, published_sort_order as sort_order,
    published_config as config
  from public.cms_events
  where published_is_enabled is true;

create or replace view public.cms_public_event_translations as
  select event_id, locale, published_content as content
  from public.cms_event_translations
  where published_content is not null;

create or replace view public.cms_public_story_milestones as
  select id, published_milestone_date as milestone_date,
    published_image_asset_id as image_asset_id, published_sort_order as sort_order,
    published_config as config
  from public.cms_story_milestones
  where published_is_enabled is true;

create or replace view public.cms_public_story_translations as
  select milestone_id, locale, published_content as content
  from public.cms_story_milestone_translations
  where published_content is not null;

create or replace view public.cms_public_families as
  select id, published_side as side, published_relationship as relationship,
    published_image_asset_id as image_asset_id, published_sort_order as sort_order,
    published_name as name
  from public.cms_families
  where published_is_enabled is true;

create or replace view public.cms_public_family_translations as
  select family_id, locale, published_content as content
  from public.cms_family_translations
  where published_content is not null;

create or replace view public.cms_public_gallery_items as
  select id, published_media_asset_id as media_asset_id,
    published_legacy_image_path as legacy_image_path, published_album as album,
    published_sort_order as sort_order, published_caption as caption,
    published_alt_text as alt_text
  from public.cms_gallery_items
  where published_is_enabled is true;

create or replace view public.cms_public_themes as
  select theme_id, published_is_enabled as is_enabled,
    published_is_default as is_default, published_config as config
  from public.cms_theme_settings
  where published_is_enabled is true;

create or replace view public.cms_public_games as
  select game_id, published_is_enabled as is_enabled,
    published_sort_order as sort_order, published_config as config
  from public.cms_game_settings
  where published_is_enabled is true;

grant select on public.cms_public_wedding_settings to anon, authenticated;
grant select on public.cms_public_setting_translations to anon, authenticated;
grant select on public.cms_public_pages to anon, authenticated;
grant select on public.cms_public_page_translations to anon, authenticated;
grant select on public.cms_public_events to anon, authenticated;
grant select on public.cms_public_event_translations to anon, authenticated;
grant select on public.cms_public_story_milestones to anon, authenticated;
grant select on public.cms_public_story_translations to anon, authenticated;
grant select on public.cms_public_families to anon, authenticated;
grant select on public.cms_public_family_translations to anon, authenticated;
grant select on public.cms_public_gallery_items to anon, authenticated;
grant select on public.cms_public_themes to anon, authenticated;
grant select on public.cms_public_games to anon, authenticated;
