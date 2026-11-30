# Marrige — Wedding Website

A multilingual wedding website foundation using Next.js App Router, TypeScript, Tailwind CSS, and next-intl.

## Requirements
- Node.js 20.9 or newer
- npm

## Getting started
```bash
npm install
cp .env.example .env.local
npm run dev
```
Visit http://localhost:3000. Locale routes: /en, /as, /sa, /hi.

## Scripts
- npm run dev — development server
- npm run lint — ESLint
- npm run typecheck — TypeScript validation
- npm run build — production build

- npm run format / format:check — Prettier
- npm run start — production server

## Structure
- app/[locale] — localized routes and layout; app/api — API handlers
- components — layout, navigation, wedding, themes, games, shared UI
- themes — Assamese, Ghibli, BTS, RDR2, Shawshank theme modules
- i18n — locale routing, request configuration, navigation, translations
- games, hooks, lib, types, config — future modules and shared code
- public/images — dummy, theme, and icon assets

## Fonts and languages
English (en), Assamese (as), Sanskrit (sa), Hindi (hi). CSS font stacks use platform fallbacks for Bengali/Assamese and Devanagari. Self-host licensed font files in a later asset pass for consistent rendering.

## Environment
See .env.example. Never commit secrets. Set NEXT_PUBLIC_SITE_URL to the canonical deployment URL.

## Scope
Foundation only. Story, events, gallery, RSVP, games, guestbook, theme selection, persistence, and backend integrations are intentionally not built yet.

Run npm install, npm run lint, npm run typecheck, and npm run build before merging.
