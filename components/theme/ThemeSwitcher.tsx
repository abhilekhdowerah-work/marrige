"use client";

import { Palette } from "lucide-react";
import { themeList } from "@/themes/registry";
import { useTheme } from "./ThemeProvider";

export function ThemeSwitcher() {
  const { themeId, setTheme } = useTheme();
  return (
    <label className="theme-switcher">
      <Palette aria-hidden="true" size={16} />
      <span className="sr-only">Choose website theme</span>
      <select aria-label="Choose website theme" value={themeId} onChange={(event) => setTheme(event.target.value as typeof themeId)}>
        {themeList.map((theme) => <option key={theme.id} value={theme.id}>{theme.name}</option>)}
      </select>
    </label>
  );
}
