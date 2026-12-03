-- Additive performance indexes for CMS list, translation and revision queries.
-- Safe to apply to the existing project; no rows or published values are changed.

create index if not exists cms_setting_translations_setting_locale_idx on public.cms_setting_translations(setting_id, locale);
create index if not exists cms_page_translations_page_locale_idx on public.cms_page_translations(page_id, locale);
create index if not exists cms_events_sort_order_idx on public.cms_events(sort_order);
create index if not exists cms_event_translations_event_locale_idx on public.cms_event_translations(event_id, locale);
create index if not exists cms_story_milestones_sort_order_idx on public.cms_story_milestones(sort_order);
create index if not exists cms_story_translations_milestone_locale_idx on public.cms_story_milestone_translations(milestone_id, locale);
create index if not exists cms_families_side_sort_order_idx on public.cms_families(side, sort_order);
create index if not exists cms_family_translations_family_locale_idx on public.cms_family_translations(family_id, locale);
create index if not exists cms_gallery_items_album_sort_order_idx on public.cms_gallery_items(album, sort_order);
create index if not exists cms_game_settings_sort_order_idx on public.cms_game_settings(sort_order);
create index if not exists cms_revisions_entity_history_idx on public.cms_content_revisions(entity_type, entity_id, revision_number desc);

-- Explicitly keep row-level security enabled on every CMS table.
alter table public.cms_admin_users enable row level security;
alter table public.cms_wedding_settings enable row level security;
alter table public.cms_setting_translations enable row level security;
alter table public.cms_pages enable row level security;
alter table public.cms_page_translations enable row level security;
alter table public.cms_events enable row level security;
alter table public.cms_event_translations enable row level security;
alter table public.cms_story_milestones enable row level security;
alter table public.cms_story_milestone_translations enable row level security;
alter table public.cms_families enable row level security;
alter table public.cms_family_translations enable row level security;
alter table public.cms_media_assets enable row level security;
alter table public.cms_gallery_items enable row level security;
alter table public.cms_theme_settings enable row level security;
alter table public.cms_game_settings enable row level security;
alter table public.cms_content_revisions enable row level security;
alter table public.cms_publishing_metadata enable row level security;