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
  const [attendance, setAttendance] = useState<"yes" | "no">("yes");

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
        attendance, attendees: Number(data.attendees ?? 1), dietary: "none", message: String(data.message ?? "")
      });
      form.reset();
      if (mode === "guestbook") window.dispatchEvent(new Event("wedding-guestbook-updated"));
    } catch { setStatus("error"); setError(t("error")); }
  }

  if (mode === "rsvp") return <form className="wedding-form figma-rsvp-form" onSubmit={submit}>
    <div className="figma-rsvp-grid">
      <label className="figma-rsvp-field"><span>{t("name")}</span><input name="name" placeholder={t("name")} required minLength={2} maxLength={80} autoComplete="name" /></label>
      <label className="figma-rsvp-field"><span>{t("email")}</span><input name="email" type="email" placeholder={t("email")} required maxLength={254} autoComplete="email" /></label>
      <fieldset className="figma-rsvp-attendance"><legend>{t("attendance")}</legend>
        <div className="figma-rsvp-choice-row">
          <button type="button" className={attendance === "yes" ? "figma-rsvp-choice is-selected" : "figma-rsvp-choice"} onClick={() => setAttendance("yes")} aria-pressed={attendance === "yes"}>{t("yes")} <span aria-hidden="true">♡</span></button>
          <button type="button" className={attendance === "no" ? "figma-rsvp-choice is-selected" : "figma-rsvp-choice"} onClick={() => setAttendance("no")} aria-pressed={attendance === "no"}>{t("no")} <span aria-hidden="true">✿</span></button>
        </div>
        <input type="hidden" name="attendance" value={attendance} />
      </fieldset>
      <label className="figma-rsvp-field"><span>{t("phone")}</span><input name="phone" type="tel" placeholder={t("phone")} required minLength={7} maxLength={20} autoComplete="tel" pattern="[+0-9() -]{7,20}" /></label>
      <label className="figma-rsvp-field"><span>{t("guests")}</span><select name="attendees" defaultValue="1" required>{Array.from({length:maxAttendees},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
      <label className="figma-rsvp-field figma-rsvp-message"><span>{t("message")}</span><textarea name="message" rows={2} maxLength={1000} placeholder={t("message")} /></label>
    </div>
    <input type="hidden" name="dietary" value="none" />
    <button className="figma-rsvp-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "…" : t("submit")} <span aria-hidden="true">↗</span></button>
    {status === "success" && <p className="form-status success" role="status">{t("success")}</p>}
    {status === "error" && <p className="form-status error" role="alert">{error || t("error")}</p>}
    <p className="storage-note">{persistent === null ? t("storagePending") : persistent ? t("storageNote") : t("storageTemporary")}</p>
  </form>;

  return <form className="wedding-form" onSubmit={submit}>
    <label>{t("name")}<input name="name" required minLength={2} maxLength={80} /></label>
    <label className="form-full">{t("message")}<textarea name="message" rows={3} maxLength={500} /></label>
    <button className="button-primary" type="submit" disabled={status === "sending"}>{status === "sending" ? "…" : t("submit")}</button>
    {status === "success" && <p className="form-status success" role="status">{t("success")}</p>}
    {status === "error" && <p className="form-status error" role="alert">{error || t("error")}</p>}
  </form>;
}
