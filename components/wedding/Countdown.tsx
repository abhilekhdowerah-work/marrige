"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export function Countdown({ target }: { target: string }) {
  const t = useTranslations("HomePage");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const id = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(id); }, []);
  const distance = Math.max(0, new Date(target).getTime() - (now ?? Date.now()));
  const values = [
    [Math.floor(distance / 86400000), t("days")],
    [Math.floor(distance / 3600000) % 24, t("hours")],
    [Math.floor(distance / 60000) % 60, t("minutes")],
    [Math.floor(distance / 1000) % 60, t("seconds")]
  ] as const;
  return <section className="countdown" aria-label={t("countdown")}><p>{t("countdown")}</p><div className="countdown-grid">{values.map(([value,label]) => <div className="countdown-unit" key={label}><strong>{String(value).padStart(2,"0")}</strong><span>{label}</span></div>)}</div></section>;
}
