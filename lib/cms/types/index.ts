export const CMS_LOCALES = ["en", "as", "sa", "hi"] as const;
export type CmsLocale = (typeof CMS_LOCALES)[number];
export type CmsEntityKey =
  | "settings" | "setting-translations" | "pages" | "page-translations"
  | "events" | "event-translations" | "story-milestones" | "story-milestone-translations"
  | "families" | "family-translations" | "media-assets" | "gallery-items"
  | "themes" | "games" | "revisions" | "publishing";
export type CmsRecord = Record<string, unknown> & { id?: string };
export type CmsEntityDefinition = {
  table: string;
  writable: readonly string[];
  requiredOnCreate: readonly string[];
  orderBy?: string;
  readOnly?: boolean;
};
