import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Countdown } from "@/components/wedding/Countdown";
import { InvitationCard } from "@/components/wedding/InvitationCard";
import { weddingContent } from "@/config/wedding";

export default function HomePage() {
  const t = useTranslations("HomePage");
  const names = `${weddingContent.couple.brideName} & ${weddingContent.couple.groomName}`;
  return (
    <main id="main-content" className="home-page">
      <section className="home-hero immersive-hero">
        <div className="home-ornament" aria-hidden="true"><span>✦</span><span>❧</span><span>✦</span></div>
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1>{names}</h1>
        <p className="home-description">{t("description")}</p>
        <Countdown target={weddingContent.wedding.date} />
        <InvitationCard names={names} date={weddingContent.wedding.dateLabel} venue={weddingContent.wedding.venue} />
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
