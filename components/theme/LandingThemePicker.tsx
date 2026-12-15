"use client";
import Image from "next/image";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { themeList } from "@/themes/registry";
import { useTheme } from "@/components/theme/ThemeProvider";

const themeArtwork: Record<string, string> = {
  assamese: "/images/dummy/theme-assamese.svg",
  ghibli: "/images/dummy/theme-ghibli.svg",
  bts: "/images/dummy/theme-bts.svg",
  shawshank: "/images/dummy/theme-shawshank.svg",
};

export function LandingThemePicker() {
  const { themeId, setTheme } = useTheme();
  const t = useTranslations("Themes");

  return (
    <div className="landing-theme-options">
      {themeList
        .filter((theme) => ["assamese", "ghibli", "bts", "shawshank"].includes(theme.id))
        .map((theme) => (
          <button
            type="button"
            key={theme.id}
            className={`landing-theme-option ${themeId === theme.id ? "is-active" : ""}`}
            onClick={() => setTheme(theme.id)}
            aria-pressed={themeId === theme.id}
          >
            <span className="landing-theme-art">
              <Image src={themeArtwork[theme.id]} alt="" fill sizes="(max-width: 760px) 18vw, 170px" />
            </span>
            <span className="landing-theme-name">
              {t(`${theme.id}.name`).replace("Studio ", "").replace(" Inspired", "")}
            </span>
            {themeId === theme.id && (
              <span className="landing-theme-check"><Check size={11} /></span>
            )}
          </button>
        ))}
    </div>
  );
}
