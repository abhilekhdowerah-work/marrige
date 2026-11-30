import { defineRouting } from "next-intl/routing";

export const locales = ["en", "as", "sa", "hi"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: true,
  localeCookie: {
    name: "MARRIGE_LOCALE",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365
  }
});
