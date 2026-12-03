# Supabase setup — Marrige CMS

This guide targets the existing Supabase project. All migrations are additive. Never reset the database or delete existing wedding data.

## 1. Environment variables

Set these in `.env.local` and your deployment environment:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Publishable/anon key for Auth and RLS-scoped REST calls |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for the existing submissions API and dashboard aggregation |
| `CMS_ADMIN_USER_ID` | UUID of the one permitted Supabase Auth administrator |
| `NEXT_PUBLIC_SITE_URL` | Canonical public website URL |

Never prefix Supabase private keys or the administrator UUID with `NEXT_PUBLIC_`. Never expose the service-role key in browser code.

## 2. Apply migrations in order

Run each file from Supabase Dashboard → SQL Editor, in this order:

1. `202612010001_wedding_submissions.sql` — existing RSVP and guestbook table.
2. `202612040001_wedding_cms_foundation.sql` — CMS tables, translations, media metadata, revisions and admin RLS.
3. `202612040002_cms_indexes_and_rls.sql` — additive indexes and explicit RLS enablement.
4. `202612040003_cms_draft_publish_columns.sql` — draft/published structural columns with existing data backfilled.
5. `202612040004_cms_publishing_media_moderation.sql` — atomic publishing RPC, private Storage bucket and object policies, guestbook moderation.
6. `202612040005_public_published_views.sql` — public read-only views that expose published columns only.

The migrations do not reset or drop existing tables. The fourth migration preserves existing values in both draft and published counterparts. The fifth marks existing guestbook entries approved to preserve their prior public visibility; new guestbook entries default to pending. The sixth exposes only explicitly published fields through views.

## 3. Configure the single administrator

1. Disable public sign-ups in Supabase Authentication settings.
2. Create the one administrator user in Supabase Auth.
3. Copy the Auth user's UUID to `CMS_ADMIN_USER_ID`.
4. Run this SQL once with that UUID:

```sql
insert into public.cms_admin_users (user_id)
values ('YOUR_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

The singleton constraint prevents a second administrator. Do not create a public registration route.

## 4. Security model

- Admin pages and every mutation validate the Supabase Auth user server-side.
- Access and refresh tokens are stored in HttpOnly, SameSite=Lax cookies.
- CMS REST requests use the administrator's access token and anon key so RLS remains active.
- The service-role key is used only by existing server-side submission/dashboard functionality.
- CMS draft APIs accept draft fields only; public views omit draft columns, revisions, admin records and RSVP data.
- Guestbook public reads are filtered to approved entries only.
- The `cms-media` Storage bucket is private. Uploads are administrator-only and limited to JPEG, PNG, WebP and AVIF files up to 12 MB.

## 5. CMS API routes

All routes below require the administrator session:

- `GET /api/admin/cms/{entity}`
- `POST /api/admin/cms/{entity}`
- `PATCH /api/admin/cms/{entity}` with `{ "id": "uuid", "data": { ...draftFields } }`
- `DELETE /api/admin/cms/{entity}?id=uuid`
- `POST /api/admin/cms/{entity}/{id}/publish` — invokes the atomic database publishing function.
- `GET /api/admin/revisions`
- `POST /api/admin/revisions/{id}/restore` — restores snapshot values into draft fields only.
- `GET /api/admin/submissions?type=rsvp|guestbook`
- `PATCH /api/admin/submissions` — guestbook approve/reject.
- `DELETE /api/admin/submissions?id=uuid` — deletes a guestbook message.
- `POST /api/admin/media` — uploads a validated image.
- `GET /api/admin/media/{id}/signed-url` — creates a short-lived private preview URL.

## 6. CMS content workflow

Create or update records in the admin workspace and save them as drafts. Review the JSON content preview, then publish an individual record. Publishing copies only that record's draft values, records a revision and updates the publication metadata in one database transaction. Restoring a revision creates a new draft state; it does not publish automatically.

The homepage reads the published `couple` and `wedding` settings keys from the public settings view and falls back to `config/wedding.ts` when no published setting exists. Other public section views are available, but their rendering components still require integration.

## 7. Storage and existing photographs

The fifth migration creates the private `cms-media` bucket and administrator-only object policies. The upload endpoint validates the MIME type and file size before uploading and recording metadata. Private preview URLs expire after five minutes.

The existing local photographs `/images/couple/1.jpeg` through `/images/couple/15.jpeg` are preserved in place. They are not renamed, moved or deleted.

## 8. Deployment checklist

1. Apply all six migrations in order.
2. Set all environment variables in the hosting provider.
3. Provision the single administrator and set `CMS_ADMIN_USER_ID`.
4. Deploy the feature branch after review and merge.
5. Sign in at `/admin/login`.
6. Create draft content, test preview and publishing, and verify public settings.
7. Test guestbook moderation and private media uploads in the deployed environment.

Live authentication, RLS and Storage behavior must be verified against your own Supabase project after the migrations are applied.
