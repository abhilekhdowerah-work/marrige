-- Marrige CMS integration: atomic publishing, private media storage, and guestbook moderation.
-- Additive only; existing submissions and published content are preserved.

alter table public.wedding_submissions
  add column if not exists moderation_status text;
update public.wedding_submissions
  set moderation_status = case when type = 'guestbook' then 'approved' else 'not_applicable' end
  where moderation_status is null;
alter table public.wedding_submissions
  alter column moderation_status set default 'not_applicable';
alter table public.wedding_submissions
  add constraint wedding_submissions_moderation_status_check
  check (moderation_status in ('pending','approved','rejected','not_applicable')) not valid;
alter table public.wedding_submissions
  validate constraint wedding_submissions_moderation_status_check;
create index if not exists wedding_submissions_guestbook_moderation_idx
  on public.wedding_submissions (moderation_status, created_at desc)
  where type = 'guestbook';

-- Create the private bucket if it does not exist. Uploads are mediated by an
-- authenticated CMS administrator and object access is not public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cms-media', 'cms-media', false, 12582912, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = false, file_size_limit = 12582912,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists cms_media_admin_select on storage.objects;
create policy cms_media_admin_select on storage.objects for select to authenticated
  using (bucket_id = 'cms-media' and public.cms_is_admin());
drop policy if exists cms_media_admin_insert on storage.objects;
create policy cms_media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'cms-media' and public.cms_is_admin());
drop policy if exists cms_media_admin_update on storage.objects;
create policy cms_media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'cms-media' and public.cms_is_admin())
  with check (bucket_id = 'cms-media' and public.cms_is_admin());
drop policy if exists cms_media_admin_delete on storage.objects;
create policy cms_media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'cms-media' and public.cms_is_admin());

-- One transaction per entity publication. The function copies only that
-- record's draft columns, records the pre-publish state, and updates metadata.
create or replace function public.cms_publish_entity(p_entity_type text, p_entity_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_record jsonb;
  v_admin uuid := auth.uid();
  v_revision_id uuid;
  v_revision_no integer;
begin
  if v_admin is null or not public.cms_is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;

  case p_entity_type
    when 'settings' then
      update public.cms_wedding_settings set published_value = draft_value, published_at = now(), updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_wedding_settings.*) into v_record;
    when 'setting-translations' then
      update public.cms_setting_translations set published_value = draft_value, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_setting_translations.*) into v_record;
    when 'pages' then
      update public.cms_pages set published_slug = draft_slug, published_sort_order = draft_sort_order,
        published_is_enabled = draft_is_enabled, published_config = draft_config, published_at = now(), updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_pages.*) into v_record;
    when 'page-translations' then
      update public.cms_page_translations set published_content = draft_content, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_page_translations.*) into v_record;
    when 'events' then
      update public.cms_events set published_event_date = draft_event_date, published_timezone = draft_timezone,
        published_venue = draft_venue, published_address = draft_address, published_map_url = draft_map_url,
        published_image_asset_id = draft_image_asset_id, published_sort_order = draft_sort_order,
        published_is_enabled = draft_is_enabled, published_config = draft_config, published_at = now(), updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_events.*) into v_record;
    when 'event-translations' then
      update public.cms_event_translations set published_content = draft_content, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_event_translations.*) into v_record;
    when 'story-milestones' then
      update public.cms_story_milestones set published_milestone_date = draft_milestone_date,
        published_image_asset_id = draft_image_asset_id, published_sort_order = draft_sort_order,
        published_is_enabled = draft_is_enabled, published_config = draft_config, published_at = now(), updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_story_milestones.*) into v_record;
    when 'story-milestone-translations' then
      update public.cms_story_milestone_translations set published_content = draft_content, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_story_milestone_translations.*) into v_record;
    when 'families' then
      update public.cms_families set published_side = draft_side, published_relationship = draft_relationship,
        published_image_asset_id = draft_image_asset_id, published_sort_order = draft_sort_order,
        published_is_enabled = draft_is_enabled, published_name = draft_name, published_at = now(), updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_families.*) into v_record;
    when 'family-translations' then
      update public.cms_family_translations set published_content = draft_content, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_family_translations.*) into v_record;
    when 'gallery-items' then
      update public.cms_gallery_items set published_media_asset_id = draft_media_asset_id,
        published_legacy_image_path = draft_legacy_image_path, published_album = draft_album,
        published_sort_order = draft_sort_order, published_is_enabled = draft_is_enabled,
        published_caption = draft_caption, published_alt_text = draft_alt_text
        where id = p_entity_id returning to_jsonb(cms_gallery_items.*) into v_record;
    when 'themes' then
      update public.cms_theme_settings set published_is_default = false, updated_at = now()
        where id <> p_entity_id and published_is_default is true
          and exists (select 1 from public.cms_theme_settings where id = p_entity_id and draft_is_default is true);
      update public.cms_theme_settings set published_is_enabled = draft_is_enabled,
        published_is_default = draft_is_default, published_config = draft_config, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_theme_settings.*) into v_record;
    when 'games' then
      update public.cms_game_settings set published_is_enabled = draft_is_enabled,
        published_sort_order = draft_sort_order, published_config = draft_config, updated_at = now()
        where id = p_entity_id returning to_jsonb(cms_game_settings.*) into v_record;
    else
      raise exception 'Unsupported publish entity: %', p_entity_type using errcode = '22023';
  end case;

  if v_record is null then raise exception 'CMS record not found' using errcode = 'P0002'; end if;

  select coalesce(max(revision_number), 0) + 1 into v_revision_no
    from public.cms_content_revisions
    where entity_type = p_entity_type and entity_id = p_entity_id;
  insert into public.cms_content_revisions(entity_type, entity_id, revision_number, change_summary, snapshot, created_by, published_at)
    values (p_entity_type, p_entity_id, v_revision_no, 'Published draft', v_record, v_admin, now())
    returning id into v_revision_id;

  insert into public.cms_publishing_metadata(id, published_revision_id, published_at, published_by, updated_at)
    values (true, v_revision_id, now(), v_admin, now())
    on conflict (id) do update set published_revision_id = excluded.published_revision_id,
      published_at = excluded.published_at, published_by = excluded.published_by, updated_at = now();

  return jsonb_build_object('id', p_entity_id, 'entity_type', p_entity_type,
    'published_at', now(), 'revision_id', v_revision_id);
end;
$$;
revoke all on function public.cms_publish_entity(text, uuid) from public;
grant execute on function public.cms_publish_entity(text, uuid) to authenticated;

-- RSVP data is never exposed publicly. Public guestbook readers see approved entries only.
create or replace view public.cms_public_guestbook
with (security_invoker = false)
as select id, name, message, created_at
from public.wedding_submissions
where type = 'guestbook' and moderation_status = 'approved';
grant select on public.cms_public_guestbook to anon, authenticated;
