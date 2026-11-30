"use client";

import { motion } from "framer-motion";
import { Check, Eye, Sparkles } from "lucide-react";
import { themeList } from "@/themes/registry";
import { useTheme } from "./ThemeProvider";

export function ThemeGallery() {
  const { themeId, setTheme, previewTheme, clearPreview } = useTheme();

  return (
    <div className="theme-gallery">
      {themeList.map((theme, index) => {
        const selected = themeId === theme.id;
        return (
          <motion.article
            key={theme.id}
            className={`theme-card ${selected ? "is-selected" : ""}`}
            onMouseEnter={() => previewTheme(theme.id)}
            onMouseLeave={clearPreview}
            onFocus={() => previewTheme(theme.id)}
            onBlur={clearPreview}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06, duration: 0.35 }}
          >
            <div className={`theme-card-art ${theme.background.className}`} aria-hidden="true">
              <span className="theme-art-sun" />
              <span className="theme-art-horizon" />
              <span className="theme-art-label">{theme.name}</span>
            </div>
            <div className="theme-card-content">
              <div className="theme-card-heading">
                <div><p className="theme-card-kicker">{theme.tagline}</p><h2>{theme.name}</h2></div>
                {selected && <span className="theme-selected-mark" aria-label="Currently selected"><Check size={15} /></span>}
              </div>
              <p className="theme-card-description">{theme.description}</p>
              <div className="theme-swatches" aria-label="Theme color palette">
                {[theme.palette.primary, theme.palette.accent, theme.palette.background, theme.palette.text].map((color) => <span key={color} style={{ backgroundColor: color }} />)}
              </div>
              <button className="theme-apply-button" type="button" onClick={() => setTheme(theme.id)}>
                {selected ? <><Check size={16} /> Selected theme</> : <><Sparkles size={16} /> Select theme</>}
              </button>
              <button className="theme-preview-button" type="button" onClick={() => previewTheme(theme.id)} onBlur={clearPreview}>
                <Eye size={15} /> Preview this theme
              </button>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
