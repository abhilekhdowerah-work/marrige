"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmissionForm } from "@/components/wedding/SubmissionForm";

export type GuestProfile = {
  name: string;
  email: string;
  phone: string;
  attendance: "yes" | "no";
  attendees: number;
  dietary: string;
  message: string;
  submittedAt: string;
};

export const GUEST_PROFILE_KEY = "marrige:guest-profile:v1";

function readProfile(): GuestProfile | null {
  try {
    const raw = window.localStorage.getItem(GUEST_PROFILE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<GuestProfile>;
    if (typeof value.name !== "string" || !value.name.trim() || (value.attendance !== "yes" && value.attendance !== "no")) return null;
    return value as GuestProfile;
  } catch {
    return null;
  }
}

export function WelcomeRsvpGate() {
  const t = useTranslations("WelcomeGate");
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<GuestProfile | null>(null);

  useEffect(() => {
    setProfile(readProfile());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || profile) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [ready, profile]);

  function saveProfile(value: Omit<GuestProfile, "submittedAt">) {
    const next: GuestProfile = { ...value, submittedAt: new Date().toISOString() };
    try {
      window.localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(next));
    } catch {
      // Continue this visit even when browser storage is unavailable.
    }
    setProfile(next);
  }

  if (!ready || profile) return null;

  return (
    <div className="welcome-rsvp-backdrop" role="presentation">
      <section className="welcome-rsvp-dialog" role="dialog" aria-modal="true" aria-labelledby="welcome-rsvp-title">
        <div className="welcome-rsvp-ornament" aria-hidden="true">✦ ❧ ✦</div>
        <p className="eyebrow">{t("eyebrow")}</p>
        <h1 id="welcome-rsvp-title">{t("title")}</h1>
        <p className="welcome-rsvp-intro">{t("intro")}</p>
        <SubmissionForm mode="rsvp" maxAttendees={6} onSuccess={saveProfile} />
        <p className="welcome-rsvp-privacy">{t("privacy")}</p>
      </section>
    </div>
  );
}

export function GuestGreeting() {
  const t = useTranslations("WelcomeGate");
  const [name, setName] = useState("");

  useEffect(() => {
    setName(readProfile()?.name ?? "");
    const sync = () => setName(readProfile()?.name ?? "");
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  if (!name) return null;
  return <div className="guest-welcome-banner"><span>{t("welcome", { name })}</span><span>{t("invited")}</span></div>;
}
