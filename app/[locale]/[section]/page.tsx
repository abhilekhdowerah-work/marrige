import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { weddingContent } from "@/config/wedding";

const sections = {
  story: "Story",
  events: "Events",
  rsvp: "RSVP",
  gallery: "Gallery",
  family: "Family",
  guestbook: "Guestbook",
  games: "Games",
  puzzle: "Puzzle"
} as const;

type Section = keyof typeof sections;

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export default async function ContentSectionPage({
  params
}: {
  params: Promise<{ locale: string; section: string }>;
}) {
  const { locale, section } = await params;
  if (!(section in sections)) notFound();
  const key = section as Section;
  const namespace = sections[key];
  const t = await getTranslations({ locale, namespace });
  const content = weddingContent;

  return (
    <main className="content-page">
      <section className="content-panel">
        <p className="eyebrow">{t("title")}</p>
        <h1>{t("title")}</h1>
        <p className="content-intro">{t("intro")}</p>

        {key === "story" && (
          <div className="content-grid">
            {(["beginning", "journey", "today"] as const).map((item) => (
              <article className="content-card" key={item}>
                <h2>{t(item)}</h2><p>{t(`${item}Text`)}</p>
              </article>
            ))}
          </div>
        )}

        {key === "events" && (
          <div className="content-grid">
            {content.events.map((event) => (
              <article className="content-card" key={event.id}>
                <h2>{event.id === "engagement" ? t("engagement") : t("wedding")}</h2>
                <dl>
                  <dt>{t("date")}</dt><dd>{event.date ?? t("comingSoon")}</dd>
                  <dt>{t("time")}</dt><dd>{event.time ?? t("comingSoon")}</dd>
                  <dt>{t("venue")}</dt><dd>{event.venue ?? content.wedding.venue ?? t("comingSoon")}</dd>
                </dl>
                <p>{event.description ?? t("comingSoon")}</p>
              </article>
            ))}
          </div>
        )}

        {key === "rsvp" && (
          <div className="content-card content-form-preview">
            <p>{t("name")} · {t("email")}</p>
            <p>{t("attendance")} · {t("yes")} / {t("no")}</p>
            <p>{t("guests")} · {t("dietary")}</p>
            <p>{t("message")}</p>
            <p className="content-note">{t("comingSoon")}</p>
          </div>
        )}

        {key === "gallery" && <p className="content-empty">{t("empty")}</p>}

        {key === "family" && (
          <div className="content-grid">
            <article className="content-card"><h2>{t("brideFamily")}</h2><p>{content.families.bride.members.join(" · ") || t("comingSoon")}</p></article>
            <article className="content-card"><h2>{t("groomFamily")}</h2><p>{content.families.groom.members.join(" · ") || t("comingSoon")}</p></article>
          </div>
        )}

        {key === "guestbook" && (
          <div className="content-card content-form-preview">
            <p>{t("name")}</p><p>{t("message")}</p><p className="content-note">{t("empty")}</p>
          </div>
        )}

        {key === "games" && <p className="content-empty">{t("comingSoon")}</p>}

        {key === "puzzle" && (
          <div className="content-card">
            <p>{t("instructions")}</p>
            <p>{t("moves")}: 0</p>
            <p className="content-note">{t("hint")}</p>
          </div>
        )}
      </section>
    </main>
  );
}
