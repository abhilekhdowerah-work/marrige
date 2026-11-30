import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { locales } from "@/i18n/routing";
const sections=["","themes","story","invitation","events","gallery","family","rsvp","location","guestbook","games"];
export default function sitemap(): MetadataRoute.Sitemap {
 const lastModified = new Date();
 return locales.flatMap((locale) => sections.map((section) => ({
  url: `${siteConfig.url.replace(/\/$/,"")}/${locale}${section ? `/${section}` : ""}`,
  lastModified, changeFrequency: section === "" ? "weekly" as const : "monthly" as const,
  priority: section === "" ? 1 : section === "rsvp" || section === "events" ? 0.8 : 0.6
 })));
}
