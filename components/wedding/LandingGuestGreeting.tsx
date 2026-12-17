"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const GUEST_PROFILE_KEY = "marrige:guest-profile:v1";

function readGuestName(): string {
  try {
    const raw = window.localStorage.getItem(GUEST_PROFILE_KEY);
    if (!raw) return "";
    const profile = JSON.parse(raw) as { name?: unknown };
    return typeof profile.name === "string" ? profile.name.trim() : "";
  } catch {
    return "";
  }
}

export function LandingGuestGreeting() {
  const t = useTranslations("HomePage");
  const [name, setName] = useState("");

  useEffect(() => {
    const syncName = () => setName(readGuestName());
    syncName();
    window.addEventListener("storage", syncName);
    window.addEventListener("marrige:guest-profile-updated", syncName);
    return () => {
      window.removeEventListener("storage", syncName);
      window.removeEventListener("marrige:guest-profile-updated", syncName);
    };
  }, []);

  if (!name) return <p className="landing-invitation-greeting">{t("invitationGreetingFallback")}</p>;
  return <p className="landing-invitation-greeting">{t("invitationGreeting", { name })}</p>;
}
