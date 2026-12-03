# Marrige CMS — Architecture and setup

## Current repository baseline

The public site is Next.js 16 / React 19 / TypeScript / Tailwind CSS 4 with next-intl. It already contains five themes, four locales (en, as, sa, hi), seven mini-games, 15 couple images and a Supabase-backed submissions API. The existing public content remains in `config/wedding.ts`; the existing theme registry and locale catalogs are not replaced.

The current Supabase integration is a server-side PostgREST adapter using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. There was no Supabase Auth SDK or CMS schema in the inspected baseline.

## CMS security model

- One Supabase Auth user is allowlisted by `CMS_ADMIN_USER_ID`.
- Public sign-up must remain disabled in Supabase Auth.
- The admin login endpoint verifies credentials with Supabase Auth and rejects every user except the allowlisted UUID.
- The session access token is stored only in an HttpOnly, SameSite=Lax cookie; it is never returned to client JavaScript.
- Every protected admin layout calls server-side `getUser` validation against Supabase Auth.
- The service-role key is server-only and must never be used for browser authentication.
- CMS tables have RLS enabled and no anonymous policies. Authenticated CMS table access is limited to the configured user row in `cms_admin_users`.

## Database

Apply migrations in order:
1. `202612010001_wedding_submissions.sql` — existing RSVP/guestbook schema.
2. `202612040001_wedding_cms_foundation.sql` — additive CMS tables, draft/published columns, translations, media metadata, gallery, themes, games, revisions and publishing metadata.

The migration does not alter or delete the existing submissions table. It creates no public policies for drafts. Published-only public views and the public data adapter are intentionally deferred until integration is implemented and tested.

## Environment

Add these server-side variables to local and deployment environments:

- `SUPABASE_URL` — existing project URL.
- `SUPABASE_SERVICE_ROLE_KEY` — existing server-only submissions key.
- `SUPABASE_ANON_KEY` — Supabase publishable/anon key used for Auth requests.
- `CMS_ADMIN_USER_ID` — UUID of the one administrator Auth user.
- `NEXT_PUBLIC_SITE_URL` — existing canonical public URL.

Never prefix either Supabase key or the admin UUID with `NEXT_PUBLIC_`.

## Initial administrator setup

1. Create or select the intended Supabase project.
2. Disable public user registration in Supabase Auth.
3. Create the administrator user from the Supabase dashboard; do not add a public registration route.
4. Copy that user's UUID into `CMS_ADMIN_USER_ID`.
5. Add `SUPABASE_ANON_KEY` to server environment variables.
6. Apply the migrations in order.
7. Insert the administrator UUID once:
   ```sql
   insert into public.cms_admin_users (user_id) values ('YOUR_AUTH_USER_UUID');
   ```
8. Deploy and test login at `/admin/login`. Verify a second Auth user cannot access the CMS.

## Current scope / not yet complete

This branch establishes the database and initial authentication/dashboard shell. It does not yet implement CMS CRUD, visual page editing, draft preview, published-only public data integration, media Storage buckets/policies, RSVP administration, guestbook moderation, revision restore, atomic publish, token refresh, or end-to-end tests. Do not call the CMS production-ready until those are implemented and tested.
