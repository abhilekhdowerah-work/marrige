"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_THEME, themes, type ThemeId } from "@/themes/registry";

type ThemeContextValue = {
  themeId: ThemeId;
  activeTheme: (typeof themes)[ThemeId];
  setTheme: (id: ThemeId) => void;
  previewTheme: (id: ThemeId) => void;
  clearPreview: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "marrige:selected-theme";

export function ThemeProvider({ children, initialTheme = DEFAULT_THEME }: Readonly<{ children: React.ReactNode; initialTheme?: ThemeId }>) {
  const [themeId, setThemeId] = useState<ThemeId>(initialTheme);
  const [previewId, setPreviewId] = useState<ThemeId | null>(null);

  useEffect(() => {
    let stored: ThemeId | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY) as ThemeId | null;
    } catch {
      // Storage may be disabled; keep the default theme.
    }
    // Restore after hydration to avoid a server/client markup mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored && stored in themes) setThemeId(stored);
  }, []);

  const effectiveId = previewId ?? themeId;
  useEffect(() => {
    document.documentElement.dataset.theme = effectiveId;
    document.documentElement.style.colorScheme = effectiveId === "bts" ? "dark" : "light";
  }, [effectiveId]);

  const value = useMemo<ThemeContextValue>(() => ({
    themeId,
    activeTheme: themes[effectiveId],
    setTheme: (id) => {
      setThemeId(id);
      setPreviewId(null);
      try {
        window.localStorage.setItem(STORAGE_KEY, id);
      } catch {
        // The selected theme remains active for this page session.
      }
    },
    previewTheme: setPreviewId,
    clearPreview: () => setPreviewId(null)
  }), [themeId, effectiveId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
