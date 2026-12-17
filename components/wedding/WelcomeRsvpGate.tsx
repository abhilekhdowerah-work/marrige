"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmissionForm } from "@/components/wedding/SubmissionForm";

export type GuestProfile = { name:string; email:string; phone:string; attendance:"yes"|"no"; attendees:number; dietary:string; message:string; submittedAt:string };
export const GUEST_PROFILE_KEY = "marrige:guest-profile:v1";

function readProfile(): GuestProfile | null {
  try {
    const raw = window.localStorage.getItem(GUEST_PROFILE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<GuestProfile>;
    if (typeof value.name !== "string" || !value.name.trim() || (value.attendance !== "yes" && value.attendance !== "no")) return null;
    return value as GuestProfile;
  } catch { return null; }
}

function OrchidCluster({ className }: { className: string }) {
  return <svg className={className} viewBox="0 0 240 190" aria-hidden="true">
    <g fill="#4d7d32"><path d="M8 82Q48 8 130 10Q82 54 8 82Z"/><path d="M18 104Q67 22 158 36Q91 64 18 104Z"/><path d="M60 118Q114 42 194 64Q123 77 60 118Z"/><path d="M25 63Q35 5 93 0Q72 35 25 63Z"/></g>
    <g stroke="#8c3b50" strokeWidth="1.4">
      {[[83,83],[121,62],[154,92],[183,119],[111,128],[55,119],[202,72]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y}) scale(${i%2?.72:1})`}>
        <ellipse cy="-13" rx="9" ry="15" fill="#f4a1b4"/><ellipse cy="13" rx="9" ry="15" fill="#ef91aa"/><ellipse cx="-13" rx="15" ry="9" fill="#f8b5c4"/><ellipse cx="13" rx="15" ry="9" fill="#f5a2b6"/><circle r="6" fill="#f4d16c" stroke="#fff1d5"/>
      </g>)}
    </g>
  </svg>;
}

export function WelcomeRsvpGate() {
  const t = useTranslations("WelcomeGate");
  const [ready,setReady] = useState(false);
  const [profile,setProfile] = useState<GuestProfile|null>(null);
  useEffect(()=>{ setProfile(readProfile()); setReady(true); },[]);
  useEffect(()=>{
    if (!ready || profile) return;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=previous;};
  },[ready,profile]);
  function saveProfile(value:Omit<GuestProfile,"submittedAt">) {
    const next={...value,submittedAt:new Date().toISOString()};
    try { window.localStorage.setItem(GUEST_PROFILE_KEY,JSON.stringify(next)); } catch {}
    window.dispatchEvent(new Event("marrige:guest-profile-updated"));
    setProfile(next);
  }
  if (!ready || profile) return null;
  return <div className="welcome-rsvp-backdrop" role="presentation">
    <section className="welcome-rsvp-dialog" role="dialog" aria-modal="true" aria-labelledby="welcome-rsvp-title">
      <div className="figma-rsvp-ornament figma-rsvp-ornament-left" aria-hidden="true">❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖</div>
      <div className="figma-rsvp-ornament figma-rsvp-ornament-right" aria-hidden="true">❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖</div>
      <OrchidCluster className="figma-rsvp-flowers figma-rsvp-flowers-top"/>
      <OrchidCluster className="figma-rsvp-flowers figma-rsvp-flowers-bottom"/>
      <img className="figma-rsvp-couple" src="/images/rsvp-couple-placeholder.svg" alt="Illustrated Assamese wedding couple placeholder"/>
      <div className="welcome-rsvp-content">
        <h1 id="welcome-rsvp-title">{t("title")}</h1>
        <p className="figma-rsvp-intro">{t("intro")}</p>
        <div className="figma-rsvp-deadline"><span aria-hidden="true">▦</span>{t("deadline")}</div>
        <SubmissionForm mode="rsvp" maxAttendees={6} onSuccess={saveProfile}/>
        <p className="figma-rsvp-footer">{t("footer")} ♡</p>
      </div>
    </section>
  </div>;
}

export function GuestGreeting() {
  const t=useTranslations("WelcomeGate");
  const [name,setName]=useState("");
  useEffect(()=>{setName(readProfile()?.name??"");const sync=()=>setName(readProfile()?.name??"");window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);},[]);
  if(!name)return null;
  return <div className="guest-welcome-banner"><span>{t("welcome",{name})}</span><span>{t("invited")}</span></div>;
}
