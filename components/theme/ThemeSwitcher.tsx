"use client";

import { Palette } from "lucide-react";
import { useTranslations } from "next-intl";
import { themeList } from "@/themes/registry";
import { useTheme } from "./ThemeProvider";

export function ThemeSwitcher() {
  const { themeId, setTheme } = useTheme();
  const t = useTranslations("Themes");
  return (
    <label className="theme-switcher">
      <Palette aria-hidden="true" size={16} />
      <span className="sr-only">{t("choose") + "asasas"}</span>
      <select aria-label={t("choose")} value={themeId} onChange={(event) => setTheme(event.target.value as typeof themeId)}>
        {themeList.map((theme) => <option key={theme.id} value={theme.id}>{t(`${theme.id}.name`)}</option>)}
      </select>
    </label>
  );
}
