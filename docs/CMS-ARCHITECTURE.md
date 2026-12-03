# Marrige CMS — architecture and setup

## Existing website baseline

The public site is Next.js 16 / React 19 / TypeScript / Tailwind CSS 4 with next-intl. Existing public content in `config/wedding.ts`, the five theme registry, four locale catalogs, seven mini-games, 15 couple images, and the RSVP/guestbook submission API are preserved.

## Supabase and authentication

- Supabase Auth is used for the single administrator. `CMS_ADMIN_USER_ID` is the only allowed Auth UUID; public sign-up should remain disabled.
- Login verifies the Auth user server-side and rejects every other user.
- Access and refresh tokens are stored in separate HttpOnly, SameSite=Lax cookies. Refresh tokens rotate through `/api/admin/session` and the protected API handler.
- Logout attempts Supabase token revocation and always clears both local cookies.
- Admin API handlers call `requireAdminApi` for each request. CMS PostgREST requests use the administrator's access token plus the anon key, so the existing `cms_is_admin()` RLS policy is evaluated rather than bypassed with service-role credentials.
- The service-role key remains server-only and is retained for the existing RSVP/guestbook storage and server dashboard aggregation.

## Migrations

Apply migrations in order from Supabase Dashboard → SQL Editor:

1. `202612010001_wedding_submissions.sql` — existing RSVP/guestbook schema.
2. `202612040001_wedding_cms_foundation.sql` — existing CMS tables, translations, draft/published columns, media metadata, gallery, themes, games, revisions and publishing metadata.
3. `202612040002_cms_indexes_and_rls.sql` — additive indexes and explicit RLS enablement.
4. `202612040003_cms_draft_publish_columns.sql` — draft/published counterparts for structural content fields, with existing values preserved during backfill.

All migrations are additive and non-destructive. Do not reset the database. CMS tables have RLS enabled; no anonymous policies are created. Authenticated table access is limited by `cms_is_admin()` and the `cms_admin_users` allowlist.

## Environment variables

- `SUPABASE_URL` — project URL.
- `SUPABASE_ANON_KEY` — Supabase publishable/anon key for Auth and RLS-scoped CMS REST calls.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only key for existing submission storage and server dashboard aggregation.
- `CMS_ADMIN_USER_ID` — UUID of the one administrator Auth user.
- `NEXT_PUBLIC_SITE_URL` — canonical public website URL.

Never prefix either Supabase key or the administrator UUID with `NEXT_PUBLIC_`. See `docs/SUPABASE-CMS-SETUP.md` for the SQL setup steps.

## CMS data access

Typed definitions, Zod request schemas, and the server-only PostgREST adapter live under `lib/cms/`. The protected route `/api/admin/cms/[entity]` supports list, create, draft-only update, delete and ordering for the configured CMS entities. Successful create/update/delete operations create immutable snapshots in `cms_content_revisions`. Translation tables support `en`, `as`, `sa` and `hi`.

Writable request schemas explicitly whitelist draft columns; published values and revision/publishing metadata are not writable through the generic CRUD API. The revision and publishing metadata endpoints are read-only.

## Not yet included

- Visual content editor UI and field-specific forms.
- Atomic publish workflow that copies validated draft data to published columns.
- Public published-only database views and switching public pages from `config/wedding.ts` to Supabase.
- Supabase Storage bucket creation, upload endpoints and object policies.
- RSVP/guestbook admin moderation and revision restore UI.
- Live Supabase integration tests; database behavior must be verified in the target project after migrations and admin allowlist setup.

Do not describe the CMS as fully production-ready until these follow-up workflows and live RLS/auth checks are completed.