"use client";

import { useEffect, useTransition } from "react";
import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";

const languageKeys: Record<Locale, string> = {
  en: "english",
  as: "assamese",
  sa: "sanskrit",
  hi: "hindi"
};

export function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const t = useTranslations("Language");
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    try { window.localStorage.setItem("marrige:selected-language", locale); } catch { /* next-intl locale cookie remains the source of truth. */ }
  }, [locale]);

  function changeLanguage(nextLocale: Locale) {
    if (nextLocale === locale) return;
    try { window.localStorage.setItem("marrige:selected-language", nextLocale); } catch { /* next-intl locale cookie remains the source of truth. */ }
    startTransition(() => router.replace(pathname, { locale: nextLocale }));
  }

  return (
    <label className="language-switcher">
      <Languages aria-hidden="true" size={16} />
      <span className="sr-only">{t("label")}</span>
      <select
        aria-label={t("label")}
        value={locale}
        disabled={isPending}
        onChange={(event) => changeLanguage(event.target.value as Locale)}
      >
        {locales.map((item) => (
          <option key={item} value={item}>{t(languageKeys[item])}</option>
        ))}
      </select>
    </label>
  );
}
