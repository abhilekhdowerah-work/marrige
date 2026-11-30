import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

type Messages = Record<string, unknown>;

function mergeMessages(fallback: Messages, translated: Messages): Messages {
  const merged: Messages = { ...fallback };
  for (const [key, value] of Object.entries(translated)) {
    const fallbackValue = fallback[key];
    if (
      value && typeof value === "object" && !Array.isArray(value) &&
      fallbackValue && typeof fallbackValue === "object" && !Array.isArray(fallbackValue)
    ) {
      merged[key] = mergeMessages(fallbackValue as Messages, value as Messages);
    } else {
      merged[key] = value;
    }
  }
  return merged;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const english = (await import("../i18n/messages/en.json")).default as Messages;
  const translated = (await import(`../i18n/messages/${locale}.json`)).default as Messages;

  return {
    locale,
    // Any untranslated message falls back to English rather than breaking the page.
    messages: locale === routing.defaultLocale ? translated : mergeMessages(english, translated)
  };
});
