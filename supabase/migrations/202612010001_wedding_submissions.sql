-- Run this once in the Supabase SQL Editor before collecting real RSVPs.
create table if not exists public.wedding_submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('rsvp', 'guestbook')),
  name text not null check (char_length(name) between 2 and 80),
  email text,
  phone text,
  attendance text check (attendance in ('yes', 'no')),
  attendees integer check (attendees between 1 and 6),
  dietary text check (dietary in ('none', 'vegetarian', 'vegan', 'other')),
  message text not null default '',
  created_at timestamptz not null default now(),
  constraint rsvp_required_fields check (
    (type = 'guestbook' and email is null and phone is null and attendance is null and attendees is null and dietary is null)
    or
    (type = 'rsvp' and email is not null and phone is not null and attendance is not null and attendees is not null and dietary is not null)
  )
);
create index if not exists wedding_submissions_guestbook_created_idx
  on public.wedding_submissions (created_at desc) where type = 'guestbook';
alter table public.wedding_submissions enable row level security;
-- No anon/authenticated policies: all writes and guestbook reads go through the server API.
-- The service-role key must remain server-only and must never use a NEXT_PUBLIC_ prefix.
