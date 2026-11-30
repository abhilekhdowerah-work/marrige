"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function HomePage() {
  const t = useTranslations("HomePage");
  return (
    <main className="home-page">
      <motion.section className="home-hero" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <div className="home-ornament" aria-hidden="true"><span>✦</span><span>❧</span><span>✦</span></div>
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1>{t("title")}</h1>
        <p className="home-description">{t("description")}</p>
        <div className="home-actions">
          <Link className="button-primary" href="/themes">Explore the themes</Link>
          <span className="home-date">A day to remember · A lifetime together</span>
        </div>
        <div className="home-seal" aria-hidden="true"><span>WITH LOVE</span><span className="home-heart">♡</span></div>
      </motion.section>
    </main>
  );
}
