# Wedding Website

A multilingual wedding website built with Next.js App Router, next-intl, TypeScript, Tailwind CSS and a configurable five-theme engine.

## Local development

```bash
npm install
npm run dev
```

Open `http://localhost:3000/en`. Supported locales are `en`, `as`, `hi` and `sa`.

## Website sections

- Welcome page with live countdown and invitation call to action
- Theme gallery with five selectable themes
- Our Story timeline
- Printable wedding invitation
- Engagement, Haldi, Mehendi, Wedding and Reception schedule
- Masonry gallery with keyboard-accessible lightbox
- Bride's and groom's family introductions
- Zod-validated RSVP form
- Venue details and Google Maps directions link
- Guestbook with sample wishes and guest submissions

Every page uses the active theme and locale. The language selector preserves the current route; theme and language preferences are remembered by the existing providers.

## Configure real wedding details

Edit `config/wedding.ts` to change:
- Couple names
- Wedding date, time, venue, address and map query
- Event schedule
- Story and gallery image paths
- Family members and portrait paths
- RSVP deadline and attendee limit
- Contact email and phone number

Keep interface copy in `i18n/messages/{en,as,hi,sa}.json`. Add the same message keys to all four files. Replace the sample SVG artwork under `public/images/dummy/` with approved photographs when available.

## RSVP and Guestbook storage warning

The current `/api/wedding-submissions` endpoint validates input with Zod and stores submissions in a process-level in-memory array. It is **temporary development storage only**:
- Data may disappear when the server restarts or a deployment/serverless instance changes.
- It is not a durable database and should not be used for collecting real guest responses.
- No claim of permanent storage is made by the UI.

Before launch, replace the in-memory adapter with a durable database or managed form service, add rate limiting, spam protection, privacy/retention policy, and secure access to RSVP records. The guestbook API currently exposes guestbook wishes publicly by design; review consent and moderation requirements before production.

## Quality checks

```bash
npm run validate:locales
npm run lint
npm run typecheck
npm run build
```

GitHub Actions runs these checks for pull requests and feature branches.

## Theme architecture

Theme IDs: `assamese`, `ghibli`, `bts`, `rdr2`, `shawshank`.

The theme registry in `themes/registry.ts` owns palette, typography, component variants and animation preferences. Theme-specific styling is applied through CSS variables and `data-theme`; locale-specific font stacks are layered on top so all five themes work with Assamese and Devanagari scripts.

## Before publishing

1. Replace all sample couple/family/event/contact details.
2. Replace SVG placeholders with authorized wedding photographs.
3. Confirm venue, map pin and schedule.
4. Connect a durable database for RSVP and guestbook.
5. Test all 20 theme/locale combinations on real mobile devices and target browsers.
6. Confirm privacy, consent and guestbook moderation requirements.
