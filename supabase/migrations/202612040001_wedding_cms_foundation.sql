-- Marrige CMS foundation. Incremental and non-destructive.
-- Apply after 202612010001_wedding_submissions.sql.
create extension if not exists pgcrypto;

create table if not exists public.cms_admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_singleton boolean not null default true check (is_singleton),
  created_at timestamptz not null default now()
);
create unique index if not exists cms_one_admin_only on public.cms_admin_users (is_singleton);

create table if not exists public.cms_wedding_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  draft_value jsonb not null default '{}'::jsonb,
  published_value jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists public.cms_setting_translations (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references public.cms_wedding_settings(id) on delete cascade,
  locale text not null check (locale in ('en','as','sa','hi')),
  draft_value jsonb not null default '{}'::jsonb,
  published_value jsonb,
  updated_at timestamptz not null default now(),
  unique(setting_id, locale)
);

create table if not exists public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  draft_config jsonb not null default '{}'::jsonb,
  published_config jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists public.cms_page_translations (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.cms_pages(id) on delete cascade,
  locale text not null check (locale in ('en','as','sa','hi')),
  draft_content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  updated_at timestamptz not null default now(),
  unique(page_id, locale)
);

create table if not exists public.cms_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  event_date timestamptz,
  timezone text not null default 'Asia/Kolkata',
  venue text,
  address text,
  map_url text,
  image_asset_id uuid,
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  draft_config jsonb not null default '{}'::jsonb,
  published_config jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists public.cms_event_translations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.cms_events(id) on delete cascade,
  locale text not null check (locale in ('en','as','sa','hi')),
  draft_content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  updated_at timestamptz not null default now(),
  unique(event_id, locale)
);

create table if not exists public.cms_story_milestones (
  id uuid primary key default gen_random_uuid(),
  milestone_date date,
  image_asset_id uuid,
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  draft_config jsonb not null default '{}'::jsonb,
  published_config jsonb,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists public.cms_story_milestone_translations (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid not null references public.cms_story_milestones(id) on delete cascade,
  locale text not null check (locale in ('en','as','sa','hi')),
  draft_content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  updated_at timestamptz not null default now(),
  unique(milestone_id, locale)
);

create table if not exists public.cms_families (
  id uuid primary key default gen_random_uuid(),
  side text not null check (side in ('bride','groom')),
  relationship text,
  image_asset_id uuid,
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  draft_name text,
  published_name text,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create table if not exists public.cms_family_translations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.cms_families(id) on delete cascade,
  locale text not null check (locale in ('en','as','sa','hi')),
  draft_content jsonb not null default '{}'::jsonb,
  published_content jsonb,
  updated_at timestamptz not null default now(),
  unique(family_id, locale)
);

create table if not exists public.cms_media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  object_path text not null,
  title text,
  alt_text text,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0),
  width integer,
  height integer,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  unique(bucket, object_path)
);
alter table public.cms_events drop constraint if exists cms_events_image_asset_id_fkey;
alter table public.cms_events add constraint cms_events_image_asset_id_fkey foreign key (image_asset_id) references public.cms_media_assets(id) on delete set null;
alter table public.cms_story_milestones drop constraint if exists cms_story_milestones_image_asset_id_fkey;
alter table public.cms_story_milestones add constraint cms_story_milestones_image_asset_id_fkey foreign key (image_asset_id) references public.cms_media_assets(id) on delete set null;
alter table public.cms_families drop constraint if exists cms_families_image_asset_id_fkey;
alter table public.cms_families add constraint cms_families_image_asset_id_fkey foreign key (image_asset_id) references public.cms_media_assets(id) on delete set null;

create table if not exists public.cms_gallery_items (
  id uuid primary key default gen_random_uuid(),
  media_asset_id uuid references public.cms_media_assets(id) on delete set null,
  legacy_image_path text,
  album text not null default 'couple',
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  draft_caption jsonb not null default '{}'::jsonb,
  published_caption jsonb,
  draft_alt_text jsonb not null default '{}'::jsonb,
  published_alt_text jsonb,
  created_at timestamptz not null default now(),
  check (media_asset_id is not null or legacy_image_path is not null)
);
create table if not exists public.cms_theme_settings (
  id uuid primary key default gen_random_uuid(),
  theme_id text not null unique,
  is_enabled boolean not null default true,
  is_default boolean not null default false,
  draft_config jsonb not null default '{}'::jsonb,
  published_config jsonb,
  updated_at timestamptz not null default now()
);
create unique index if not exists cms_single_default_theme on public.cms_theme_settings(is_default) where is_default;
create table if not exists public.cms_game_settings (
  id uuid primary key default gen_random_uuid(),
  game_id text not null unique,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  draft_config jsonb not null default '{}'::jsonb,
  published_config jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.cms_content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  revision_number integer not null,
  change_summary text,
  snapshot jsonb not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  published_at timestamptz,
  unique(entity_type, entity_id, revision_number)
);
create index if not exists cms_revisions_created_idx on public.cms_content_revisions(created_at desc);
create table if not exists public.cms_publishing_metadata (
  id boolean primary key default true check (id),
  published_revision_id uuid references public.cms_content_revisions(id) on delete set null,
  published_at timestamptz,
  published_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- SECURITY DEFINER avoids recursive RLS evaluation when policies check the admin allowlist.
create or replace function public.cms_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $
  select exists (
    select 1 from public.cms_admin_users
    where user_id = auth.uid()
  );\n$;\nrevoke all on function public.cms_is_admin() from public;
grant execute on function public.cms_is_admin() to authenticated;

-- All CMS tables are private by default. Public readers receive only explicit
-- published-column views in a later integration phase; drafts stay server/admin-only.
do $$
declare t text;
begin
  foreach t in array array[
    'cms_admin_users','cms_wedding_settings','cms_setting_translations',
    'cms_pages','cms_page_translations','cms_events','cms_event_translations',
    'cms_story_milestones','cms_story_milestone_translations','cms_families',
    'cms_family_translations','cms_media_assets','cms_gallery_items',
    'cms_theme_settings','cms_game_settings','cms_content_revisions',
    'cms_publishing_metadata'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists cms_admin_all on public.%I', t);
    execute format(
      'create policy cms_admin_all on public.%I for all to authenticated using (public.cms_is_admin()) with check (public.cms_is_admin())',
      t
    );
  end loop;
end $$;

-- No anon policies are created. Public access is intentionally added only
-- through safe published-only views after the public data adapter is implemented.
