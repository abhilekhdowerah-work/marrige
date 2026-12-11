"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

type Mode = "rsvp" | "guestbook";
type GuestProfileInput = { name: string; email: string; phone: string; attendance: "yes" | "no"; attendees: number; dietary: string; message: string };

export function SubmissionForm({ mode, maxAttendees = 6, onSuccess }: { mode: Mode; maxAttendees?: number; onSuccess?: (profile: GuestProfileInput) => void }) {
  const t = useTranslations(mode === "rsvp" ? "RSVP" : "Guestbook");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [persistent, setPersistent] = useState<boolean | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus("sending"); setError("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/wedding-submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: mode, ...data }) });
      if (!response.ok) throw new Error(t("error"));
      const result = await response.json() as { persistent?: boolean };
      setPersistent(result.persistent === true); setStatus("success");
      if (mode === "rsvp" && onSuccess) onSuccess({
        name: String(data.name ?? "").trim(), email: String(data.email ?? ""), phone: String(data.phone ?? ""),
        attendance: data.attendance === "no" ? "no" : "yes", attendees: Number(data.attendees ?? 1),
        dietary: String(data.dietary ?? "none"), message: String(data.message ?? "")
      });
      form.reset();
      if (mode === "guestbook") window.dispatchEvent(new Event("wedding-guestbook-updated"));
    } catch { setStatus("error"); setError(t("error")); }
  }

  return <form className="wedding-form" onSubmit={submit}>
    <label>{t("name")}<input name="name" required minLength={2} maxLength={80} autoComplete="name" /></label>
    {mode === "rsvp" && <>
      <label>{t("email")}<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label>{t("phone")}<input name="phone" type="tel" required minLength={7} maxLength={20} autoComplete="tel" pattern="[+0-9() -]{7,20}" /></label>
      <label>{t("attendance")}<select name="attendance" required defaultValue=""><option value="" disabled>—</option><option value="yes">{t("yes")}</option><option value="no">{t("no")}</option></select></label>
      <label>{t("guests")}<input name="attendees" type="number" min="1" max={maxAttendees} defaultValue="1" required /></label>
      <label>{t("dietary")}<select name="dietary" defaultValue="none"><option value="none">{t("dietaryNone")}</option><option value="vegetarian">{t("vegetarian")}</option><option value="vegan">{t("vegan")}</option><option value="other">{t("other")}</option></select></label>
    </>}
    <label className="form-full">{t("message")}<textarea name="message" rows={3} maxLength={mode === "rsvp" ? 1000 : 500} /></label>
    <button className="button-primary" type="submit" disabled={status === "sending"}>{status === "sending" ? "…" : t("submit")}</button>
    {status === "success" && <p className="form-status success" role="status">{t("success")}</p>}
    {status === "error" && <p className="form-status error" role="alert">{error || t("error")}</p>}
    <p className="storage-note form-full">{persistent === null ? t("storagePending") : persistent ? t("storageNote") : t("storageTemporary")}</p>
  </form>;
}
