"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { InvitationCard } from "@/components/wedding/InvitationCard";
import { weddingContent } from "@/config/wedding";

export default function HomePage() {
  const t = useTranslations("HomePage");
  const invitation = useTranslations("Invitation");
  const names = [weddingContent.couple.brideName, weddingContent.couple.groomName].filter(Boolean).join(" & ");
  return (
    <main className="home-page">
      <motion.section className="home-hero" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <div className="home-ornament" aria-hidden="true"><span>✦</span><span>❧</span><span>✦</span></div>
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1>{t("title")}</h1>
        <p className="home-description">{t("description")}</p>
        <InvitationCard names={names || invitation("namesPending")} date={weddingContent.wedding.date} venue={weddingContent.wedding.venue} />
        <div className="home-actions">
          <Link className="button-primary" href="/themes">{t("exploreThemes")}</Link>
          <span className="home-date">{t("dateLine")}</span>
        </div>
        <div className="home-seal" aria-hidden="true"><span>♡</span></div>
      </motion.section>
    </main>
  );
}
