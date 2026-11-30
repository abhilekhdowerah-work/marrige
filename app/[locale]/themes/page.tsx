"use client";

import { useTranslations } from "next-intl";
import { ThemeGallery } from "@/components/theme/ThemeGallery";

export default function ThemesPage() {
  const t = useTranslations("ThemePage");
  return (
    <main id="main-content" className="theme-page">
      <section className="theme-page-intro">
        <p className="eyebrow"><span /> {t("eyebrow")}</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
        <div className="theme-page-note">{t("hint")}</div>
      </section>
      <ThemeGallery />
    </main>
  );
}
