# Marrige — Multilingual Wedding Website

A themeable, multilingual wedding website built with Next.js App Router, TypeScript, Tailwind CSS, next-intl, and Framer Motion.

## Getting started

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Supported locales are `/en`, `/as`, `/sa`, and `/hi`.

## Internationalization

- Locale routing and message loading are configured in `i18n/routing.ts` and `i18n/request.ts`.
- Translation dictionaries are maintained in `i18n/messages/{en,as,sa,hi}.json`.
- The default locale is English. Locale-prefixed routes preserve the current page when switching languages.
- The language switcher stores the selected locale locally and next-intl persists it in a cookie.
- Assamese uses Assamese script; Hindi and Sanskrit use Devanagari. CSS font stacks provide script-appropriate fallbacks.
- Add all new user-facing copy to all four dictionaries; do not hardcode interface text in React components.

## Wedding content

Replace the placeholders in `config/wedding.ts` with confirmed names, dates, event details, venue, family members and contact details. Factual wedding details are deliberately kept separate from translation dictionaries.

## Theme engine

Theme definitions live in `themes/registry.ts`; the ThemeProvider stores the selected theme and temporary previews. The theme picker and navigation switcher read from the registry. Five themes remain available in every locale.

## Adding a translation

1. Add the message key to all four JSON dictionaries.
2. Use `useTranslations` in client components or `getTranslations` in server components.
3. Use translated accessible labels for buttons, controls and image descriptions.
4. Run lint, typecheck and production build.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

No copyrighted characters, logos, film stills or official artwork are bundled. Theme artwork is composed from original CSS treatments.
