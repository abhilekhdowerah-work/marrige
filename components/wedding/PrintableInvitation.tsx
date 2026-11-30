"use client";
import { Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import { weddingContent } from "@/config/wedding";

export function PrintableInvitation() {
  const t = useTranslations("Invitation");
  return <section className="printable-invitation">
    <div className="print-invitation-inner">
      <p className="eyebrow">{t("title")}</p>
      <div className="invitation-ornament" aria-hidden="true">✦ ❧ ✦</div>
      <p>{t("message")}</p>
      <h1>{weddingContent.couple.brideName}<span>&</span>{weddingContent.couple.groomName}</h1>
      <div className="invitation-families"><span>{t("brideFamily")}</span><span>{t("groomFamily")}</span></div>
      <p className="invitation-date-large">{weddingContent.wedding.dateLabel}</p>
      <p>{weddingContent.wedding.time}</p>
      <h2>{weddingContent.wedding.venue}</h2>
      <p>{weddingContent.wedding.address}</p>
      <p className="invitation-ornament" aria-hidden="true">❦</p>
    </div>
    <button className="button-primary print-button" onClick={() => window.print()}><Printer size={16}/>{t("print")}</button>
    <p className="storage-note">{t("printNote")}</p>
  </section>;
}
