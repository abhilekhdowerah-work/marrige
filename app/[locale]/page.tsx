import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Countdown } from "@/components/wedding/Countdown";
import { InvitationCard } from "@/components/wedding/InvitationCard";
import { weddingContent } from "@/config/wedding";
import { getPublishedWeddingSettings } from "@/lib/cms/public";

export default async function HomePage() {
  const t = await getTranslations("HomePage");
  const published = await getPublishedWeddingSettings();
  const couple = typeof published.couple === "object" && published.couple !== null ? published.couple as Record<string, unknown> : {};
  const wedding = typeof published.wedding === "object" && published.wedding !== null ? published.wedding as Record<string, unknown> : {};
  const brideName = typeof couple.brideName === "string" ? couple.brideName : weddingContent.couple.brideName;
  const groomName = typeof couple.groomName === "string" ? couple.groomName : weddingContent.couple.groomName;
  const weddingDate = typeof wedding.date === "string" ? wedding.date : weddingContent.wedding.date;
  const dateLabel = typeof wedding.dateLabel === "string" ? wedding.dateLabel : weddingContent.wedding.dateLabel;
  const venue = typeof wedding.venue === "string" ? wedding.venue : weddingContent.wedding.venue;
  const names = brideName + " & " + groomName;
  return (
    <main id="main-content" className="home-page">
      <section className="home-hero immersive-hero">
        <div className="home-ornament" aria-hidden="true"><span>✦</span><span>❧</span><span>✦</span></div>
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1>{names}</h1>
        <p className="home-description">{t("description")}</p>
        <Countdown target={weddingDate} />
        <InvitationCard names={names} date={dateLabel} venue={venue} />
        <div className="home-actions">
          <Link className="button-primary" href="/invitation">{t("invitation")}</Link>
          <Link className="home-secondary-link" href="/themes">{t("exploreThemes")}</Link>
          <span className="home-date">{t("dateLine")}</span>
        </div>
        <div className="home-seal" aria-hidden="true"><span className="home-heart">♡</span></div>
      </section>
    </main>
  );
}
