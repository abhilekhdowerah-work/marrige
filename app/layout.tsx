import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./rsvp-welcome.css";

export const metadata: Metadata = {
  title: "Marrige",
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
