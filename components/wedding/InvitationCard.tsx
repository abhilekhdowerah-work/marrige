"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

export function InvitationCard({ names, date, venue, children }: Readonly<{ names: string; date: string | null; venue: string | null; children?: ReactNode }>) {
  const t = useTranslations("Invitation");
  return (
    <article className="invitation-card">
      <p className="invitation-kicker">{t("withFamilies")}</p>
      <div className="invitation-rule" aria-hidden="true">✦</div>
      <h2>{names}</h2>
      <p className="invitation-copy">{t("invite")}</p>
      <p className="invitation-date">{date ?? t("datePending")}</p>
      <p className="invitation-venue">{venue ?? t("venuePending")}</p>
      {children}
    </article>
  );
}
