import type { ReactNode } from "react";

export function InvitationCard({ names, date, venue, children }: Readonly<{ names: string; date: string; venue: string; children?: ReactNode }>) {
  return (
    <article className="invitation-card">
      <p className="invitation-kicker">Together with our families</p>
      <div className="invitation-rule" aria-hidden="true">✦</div>
      <h2>{names}</h2>
      <p className="invitation-copy">joyfully invite you to celebrate their wedding</p>
      <p className="invitation-date">{date}</p>
      <p className="invitation-venue">{venue}</p>
      {children}
    </article>
  );
}
