"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useTheme } from "./ThemeProvider";

export function ThemeLoadingScreen() {
  const { activeTheme } = useTheme();
  const t = useTranslations("Loading");
  return (
    <div className="theme-loading-screen" role="status" aria-live="polite">
      <motion.div className="theme-loading-emblem"
        animate={activeTheme.animation.ambient ? { rotate: [0, 8, -8, 0], scale: [1, 1.04, 1] } : { opacity: [0.65, 1, 0.65] }}
        transition={{ duration: activeTheme.animation.duration * 4, repeat: Infinity, ease: "easeInOut" }}>✦</motion.div>
      <span>{t("message")}</span>
    </div>
  );
}
