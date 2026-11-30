"use client";

import { motion } from "framer-motion";
import { Check, Eye, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { themeList } from "@/themes/registry";
import { useTheme } from "./ThemeProvider";

export function ThemeGallery() {
  const { themeId, setTheme, previewTheme, clearPreview } = useTheme();
  const t = useTranslations("Themes");

  return (
    <div className="theme-gallery">
      {themeList.map((theme, index) => {
        const selected = themeId === theme.id;
        return (
          <motion.article key={theme.id} className={`theme-card ${selected ? "is-selected" : ""}`}
            onMouseEnter={() => previewTheme(theme.id)} onMouseLeave={clearPreview}
            onFocus={() => previewTheme(theme.id)} onBlur={clearPreview}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.35 }}>
            <div className={`theme-card-art ${theme.background.className}`} aria-hidden="true">
              <span className="theme-art-sun" /><span className="theme-art-horizon" />
              <span className="theme-art-label">{t(`${theme.id}.name`)}</span>
            </div>
            <div className="theme-card-content">
              <div className="theme-card-heading">
                <div><p className="theme-card-kicker">{t(`${theme.id}.tagline`)}</p><h2>{t(`${theme.id}.name`)}</h2></div>
                {selected && <span className="theme-selected-mark" aria-label={t("currentlySelected")}><Check size={15} /></span>}
              </div>
              <p className="theme-card-description">{t(`${theme.id}.description`)}</p>
              <div className="theme-swatches" aria-label={t("palette")}>
                {[theme.palette.primary, theme.palette.accent, theme.palette.background, theme.palette.text].map((color) => <span key={color} style={{ backgroundColor: color }} />)}
              </div>
              <button className="theme-apply-button" type="button" onClick={() => setTheme(theme.id)}>
                {selected ? <><Check size={16} /> {t("selected")}</> : <><Sparkles size={16} /> {t("select")}</>}
              </button>
              <button className="theme-preview-button" type="button" onClick={() => previewTheme(theme.id)} onBlur={clearPreview}>
                <Eye size={15} /> {t("preview")}
              </button>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
