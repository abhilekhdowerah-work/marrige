# Marrige — Multilingual Wedding Website

A themeable, multilingual wedding website built with Next.js App Router, TypeScript, Tailwind CSS, next-intl, and Framer Motion.

## Getting started
- Node.js 20.9+
- npm

<<<<<<< HEAD
## Scripts
- npm run dev — development server
- npm run lint — ESLint
- npm run typecheck — TypeScript validation
- npm run build — production build

- npm run format / format:check — Prettier
- npm run start — production server
=======
    npm install
    cp .env.example .env.local
    npm run dev
>>>>>>> 0a9e9ce3620a80f2c614e488e7aa76b05ae05b67

Open http://localhost:3000. Locales: /en, /as, /sa, /hi.

## Theme engine
The theme engine is configuration-driven. Theme definitions live in themes/registry.ts and share a WeddingTheme contract: identity, palette, font stacks, background, component variants, animation preferences, and decorative asset descriptors.

- components/theme/ThemeProvider.tsx owns selected and temporary preview themes.
- The selected theme is stored in localStorage under marrige:selected-theme.
- The default is Assamese Traditional.
- CSS custom properties are applied through data-theme on the document root.
- ThemeSwitcher is available in the global navigation.
- ThemeGallery provides responsive preview cards and theme selection.
- ThemeLoadingScreen and InvitationCard are reusable theme-aware presentation components.

### Adding a theme
1. Add a new ThemeId value in themes/registry.ts.
2. Add a complete configuration object matching WeddingTheme.
3. Add matching root CSS tokens and a theme background class in app/globals.css.
4. Add original or licensed assets under public/images/themes.
5. The theme picker and navigation switcher read from the registry automatically.

All themes share the same page components and wedding content. Theme-specific styling is expressed through tokens and semantic CSS selectors, not duplicated pages.

## Current themes
- Assamese Traditional — woven silk-inspired geometry and ceremonial ivory, red and gold
- Ghibli Inspired — storybook sky, meadow gradients and gentle ambient motion; original CSS scenery only
- BTS Inspired — starlight, lavender and midnight violet; no official marks or artwork
- Frontier Romance — sepia parchment and western print styling inspired by frontier storytelling
- Freedom & Hope — cinematic slate, paper and sunlight inspired by themes of hope and freedom

No copyrighted characters, logos, film stills, or official artwork are bundled. Theme thumbnails and decorative treatments are original CSS compositions.

## Project structure
- app/[locale] — localized pages
- components/layout — global shell and navigation
- components/theme — provider, switcher, gallery, loading presentation
- components/wedding — reusable wedding presentation components
- themes — theme registry and configuration
- i18n — locale routing and translations
- hooks, lib, types, config — shared utilities

## Quality checks
Run npm run lint, npm run typecheck, and npm run build before merging.

The GitHub integration used for this change can commit and inspect repository files, but it does not provide a local Node.js checkout. These commands still need to be run in CI or locally before merging.
