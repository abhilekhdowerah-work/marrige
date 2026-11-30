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


## Wedding mini-game arcade

Open `/{locale}/games` (for example `/en/games`) to play seven lightweight browser games:

1. Love Story Puzzle — 3×3 and 4×4 picture tile arrangement, desktop drag/drop and tap-to-swap controls.
2. Find the Differences — paired original wedding illustrations and five tap targets.
3. Memory Match — 6, 8 or 10 symbol pairs.
4. Wedding Word Hunt — localized wedding vocabulary in English, Assamese, Hindi and Sanskrit, with Unicode-aware letter grouping.
5. Couple Trivia — sample multiple-choice questions.
6. Unlock the Love Letter — six riddle stages with localized clues and answers.
7. Sliding Puzzle — solvable 3×3 and 4×4 sliding tile boards.

Game progress is stored in browser localStorage without registration: attempts, completed games, best scores and the first-win badge. Clearing browser storage clears this demo progress. Game logic is React and CSS only; no external game engine or copyrighted game artwork is used. The paired difference art and puzzle backdrop are local original SVG illustrations.

Run `npm run validate:games` to check the game catalog and required copy in all four locale files. The UI adapts through the existing theme CSS variables and respects reduced-motion preferences.
