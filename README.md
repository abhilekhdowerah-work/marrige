# Wedding Website

A premium, responsive wedding experience built with Next.js App Router, TypeScript, next-intl, Tailwind CSS, Zod and a configurable five-theme system.

## Included experience

- Welcome page with localized countdown, invitation preview and theme/language controls
- Five themes: Assamese Traditional, Ghibli-inspired, BTS-inspired, Western/frontier-inspired and cinematic hope-inspired
- Four locales: English (`en`), Assamese (`as`), Sanskrit (`sa`) and Hindi (`hi`)
- Our Story timeline, printable invitation, event schedule, gallery/lightbox, family introductions and venue directions
- Zod-validated RSVP and guestbook forms
- Seven browser mini-games with local best scores, completion badges and attempts
- Responsive navigation, skip-to-content and visible keyboard focus, reduced-motion styles, keyboard-operated lightbox and language/theme preferences
- Localized page metadata, canonical URLs, generated 1200×630 PNG Open Graph/Twitter cards, sitemap, robots.txt and SVG favicon
- Local original SVG demo artwork

## Requirements and local setup

- Node.js 22 LTS (matches CI)
- npm 10+ (use the committed `package-lock.json`)

```bash
git clone https://github.com/abhilekhdowerah-work/marrige.git
cd marrige
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000/en](http://localhost:3000/en). Locale-prefixed routes are used for all pages. The app can run locally without Supabase; in development, submissions use temporary in-memory storage and are clearly labelled as temporary.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical public URL, e.g. `https://your-domain.com` |
| `SUPABASE_URL` | Production submissions | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Production submissions | Server-only Supabase service role key; never expose it with a `NEXT_PUBLIC_` prefix |

Keep `.env.local` out of Git. Never put a service-role key in client components, browser storage, public variables or screenshots.

## Durable RSVP and guestbook setup (required before launch)

The API supports Supabase PostgREST without exposing database credentials to the browser.

1. Create a Supabase project.
2. Open its SQL Editor and run `supabase/migrations/202612010001_wedding_submissions.sql`.
3. In Vercel Project → Settings → Environment Variables, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for Production (and Preview if desired).
4. Set `NEXT_PUBLIC_SITE_URL` to the canonical deployed URL.
5. Redeploy, then submit one test RSVP and one guestbook wish. Confirm they remain after a redeploy/restart.
6. Verify that guestbook GET returns only guestbook name/message/date fields and never RSVP records.

When Supabase is not configured, production POST and GET requests return HTTP 503 rather than pretending to save responses. Local development falls back to temporary process memory. RSVP data is not publicly exposed by GET.

**Before accepting real guest information:** configure provider-level rate limiting/WAF and bot protection (e.g. Turnstile), define access controls and a retention/deletion policy, obtain consent, and test backup/restore. The current API has origin validation and server-side Zod validation but does not implement distributed rate limiting or CAPTCHA. The service-role API adapter is designed for a small wedding RSVP workload, not high-volume public form traffic.

## Configure wedding details and photographs

Edit `config/wedding.ts` only:
- Couple names and family display names
- Date, local time, venue, postal address and map search query
- Engagement, Haldi, Mehendi, ceremony and reception schedule
- Story milestones, family biographies and image paths
- Gallery captions/image paths
- RSVP deadline, attendee cap and contact information

Interface copy belongs in `i18n/messages/{en,as,hi,sa}.json`. Keep personal names, dates, contact details and other wedding-specific facts in `config/wedding.ts`, not duplicated in translation catalogs.

Add the 15 initial couple photographs to `public/images/couple/` using these exact filenames: `1.jpeg`, `2.jpeg`, …, `15.jpeg`. The gallery is configured to load `/images/couple/1.jpeg` through `/images/couple/15.jpeg`; preserve this naming and folder path when uploading. Future photographs can be added by extending the `gallery` array in `config/wedding.ts`. Use descriptive localized captions/alt text when available, and get permission from everyone whose photo is published. Do not upload private guest photos without consent.

## Add a theme

1. Add a typed entry to `themes/registry.ts` and update `ThemeId`.
2. Add matching CSS variables and presentation rules in `app/globals.css`.
3. Add translated `name`, `tagline` and `description` keys under `Themes` in all four message catalogs.
4. Add any original, licensed decoration assets under `public/images/themes/`.
5. Run `npm run validate:locales`, `npm run lint`, `npm run typecheck` and `npm run build`.

Theme and locale are independent; avoid hard-coding a locale-specific font in a theme. Existing script-specific font stacks are applied from the document language.

## Add a language

1. Add its locale identifier to `i18n/routing.ts`.
2. Create `i18n/messages/<locale>.json` with the complete message-key structure from `en.json`.
3. Add its display label in `Language` and the language switcher mapping in `components/navigation/LanguageSwitcher.tsx`.
4. Add suitable script fonts and fallbacks in `app/globals.css`.
5. Update locale validation and test every route, form, game and theme in the new locale.

The request config merges missing translated keys from English at runtime. The validation script still requires complete, matching catalogs so fallback does not hide incomplete translations.

## Add a mini-game

1. Add the game ID to `GAME_IDS` in `games/engine/progress.ts`.
2. Implement its game state and UI in a dedicated component under `components/games/` (or split the existing `GameArena` into per-game modules).
3. Add the route metadata/title/help text and localized game strings in all four `GamePlay` catalogs.
4. Add difficulty/time/icon metadata in `components/games/GameDashboard.tsx`.
5. Add the game to `scripts/validate-games.mjs` and update the completion/progress UI if needed.
6. Test keyboard/touch interaction, replay, pause, locale/theme switching and progress persistence.

## Routes and repository map

- `app/[locale]/page.tsx` — welcome/countdown
- `app/[locale]/[section]/page.tsx` — story, invitation, events, gallery, family, RSVP, location, guestbook and puzzle preview
- `app/[locale]/themes/page.tsx` — theme selection
- `app/[locale]/games/page.tsx` and `games/[game]/page.tsx` — game dashboard and individual games
- `app/api/wedding-submissions/route.ts` — validated RSVP/guestbook API
- `components/layout`, `components/navigation`, `components/theme`, `components/wedding`, `components/games` — reusable UI
- `config/wedding.ts`, `config/site.ts` — wedding content and site metadata
- `i18n/` — locale routing and translation catalogs
- `themes/registry.ts` — theme definitions
- `games/engine/progress.ts` — local game progress
- `supabase/migrations/` — durable submission schema
- `public/images/dummy/` — replaceable demo art
- `scripts/` — catalog, game and integration validation

## Quality checks

```bash
npm run validate:locales
npm run validate:games
npm run validate:production
npm run lint
npm run typecheck
npm run build
# or run all checks in sequence
npm run check
```

GitHub Actions runs `npm ci`, catalog/game/integration validation, ESLint, TypeScript and a production build for pull requests and feature branches.

These automated checks do not replace hands-on QA. Before launch, test the 20 theme/locale combinations, mobile widths, current Safari/Chrome/Firefox, screen readers, keyboard-only navigation, form success/error states, and every game on physical touch devices.

## Deploy to Vercel

1. Push the reviewed `main` branch to GitHub and import this repository in Vercel.
2. Select Next.js; use Node.js 22.x.
3. Build command: `npm run build`; install command: `npm ci`; output directory: leave the Next.js default.
4. Add the three environment variables above. Apply the Supabase migration before enabling production RSVP.
5. Deploy a Preview first. Check `/en`, `/as`, `/hi`, `/sa`, `/sitemap.xml`, `/robots.txt`, theme persistence, language routing, RSVP and guestbook.
6. Add the custom domain in Vercel, update `NEXT_PUBLIC_SITE_URL`, and redeploy.
7. Run the post-deployment checklist below before sharing the URL with guests.

## Placeholder content to replace before publication

- Bride: **Ananya Deka** (sample)
- Groom: **Arjun Saikia** (sample)
- Wedding date: **18 April 2027, 10:30 AM** (sample)
- Venue: **The Garden Pavilion, Beltola, Guwahati** (sample address)
- Event dates, times, descriptions and residences (sample)
- Family names, relationships, biographies and portraits (sample)
- Contact: **hello@example.com**, **+91 90000 00000** (sample)
- Story timeline, gallery captions and all SVG couple/family/event images (illustrations only)
- Trivia questions and sample guestbook wishes
- Canonical production domain and Supabase credentials

## Production readiness notes

The repository is deployment-prepared but cannot be considered fully launch-ready until the couple replaces placeholder information, configures Supabase, applies the SQL migration, sets the production environment variables, adds spam/rate protection and completes manual device/accessibility QA. No Vercel deployment or real-device testing is performed by this repository change.
