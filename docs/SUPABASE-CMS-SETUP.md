# Supabase setup — Marrige CMS backend

This guide is for the existing Supabase project. The migrations are additive; do not reset the project or delete existing data.

## 1. Environment variables

Set these in `.env.local` and the deployment environment:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Publishable/anon key for Auth and RLS-scoped REST calls |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used by existing RSVP/guestbook storage and dashboard reads |
| `CMS_ADMIN_USER_ID` | UUID of the one permitted Supabase Auth administrator |
| `NEXT_PUBLIC_SITE_URL` | Canonical public website URL |

Never prefix either Supabase key or the administrator UUID with `NEXT_PUBLIC_`. Never put the service-role key in browser code.

## 2. Apply existing migrations

In Supabase Dashboard → SQL Editor, run the existing migrations in chronological order:

1. `supabase/migrations/202612010001_wedding_submissions.sql`
2. `supabase/migrations/202612040001_wedding_cms_foundation.sql`
3. `supabase/migrations/202612040002_cms_indexes_and_rls.sql`
4. `supabase/migrations/202612040003_cms_draft_publish_columns.sql`

The first creates the existing RSVP/guestbook table. The second creates the CMS tables and administrator RLS allowlist. The third adds non-destructive indexes and explicitly reaffirms RLS on every CMS table. The fourth adds separate draft/published structural fields and backfills existing values without overwriting them. All are additive; no destructive reset is required.

## 3. Configure the single administrator

1. Disable public sign-ups in Supabase Authentication settings.
2. Create the one administrator in Supabase Auth.
3. Copy the Auth user's UUID to `CMS_ADMIN_USER_ID`.
4. Run the following SQL once, replacing the placeholder with that UUID:

```sql
insert into public.cms_admin_users (user_id)
values ('YOUR_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

The unique singleton index prevents adding a second administrator. Do not expose an administrator registration endpoint.

## 4. Security model

- Admin page access is checked server-side against Supabase Auth.
- Access and refresh tokens are stored in HttpOnly, SameSite=Lax cookies.
- Admin API mutations revalidate the administrator and use the user's Supabase access token against PostgREST, so the existing RLS policies remain in force.
- Draft writes target only draft columns. Published columns are not accepted by the request schemas.
- RSVP and guestbook submission routes remain unchanged.
- The service-role key is not used by the CMS CRUD route.

## 5. CMS API

All endpoints require the administrator session:

- `GET /api/admin/cms/{entity}`
- `POST /api/admin/cms/{entity}`
- `PATCH /api/admin/cms/{entity}` with `{ "id": "uuid", "data": { ...draft fields... } }`
- `DELETE /api/admin/cms/{entity}?id=uuid`
- `POST /api/admin/cms/{entity}` with `{ "operation": "reorder", "ids": ["uuid", ...] }` for ordered entities.

Entity keys: `settings`, `setting-translations`, `pages`, `page-translations`, `events`, `event-translations`, `story-milestones`, `story-milestone-translations`, `families`, `family-translations`, `media-assets`, `gallery-items`, `themes`, `games`, `revisions`, `publishing`.

The revisions and publishing metadata endpoints are read-only. A dedicated transactional publish/rollback workflow is a later phase; these endpoints do not publish content.

## 6. Storage

Media metadata CRUD is available, but this change does not create or alter Supabase Storage buckets or object policies. Configure a private bucket separately before uploading media; use signed URLs for private assets.\n## Storage and moderation setup\n\nThe fifth migration creates a private `cms-media` Storage bucket (12 MB maximum; JPEG, PNG, WebP and AVIF) and policies that require the configured CMS administrator. It also adds `moderation_status` to `wedding_submissions`, marks existing guestbook messages approved to preserve their current visibility, and defaults new guestbook messages to pending. Public guestbook reads are filtered to approved entries.\n\nApply all five migrations in order. Do not reset the project.\n\nThe sixth migration creates public read-only views for published settings, pages, events, story milestones, family, gallery, themes and games. These views intentionally omit draft fields, admin data, revisions and RSVP records. The homepage currently consumes published `couple` and `wedding` settings; the other views are available for subsequent public section integration.\n