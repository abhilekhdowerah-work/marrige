import "server-only";

type SettingsRow = { setting_key: string; value: unknown };
function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_ANON_KEY;
  return url && key ? { url, key } : null;
}

/** Reads only the explicitly granted published settings projection. Never reads draft tables. */
export async function getPublishedWeddingSettings(): Promise<Record<string, unknown>> {
  const settings = config();
  if (!settings) return {};
  try {
    const response = await fetch(
      settings.url + "/rest/v1/cms_public_wedding_settings?select=setting_key,value",
      { headers: { apikey: settings.key, Authorization: "Bearer " + settings.key }, next: { revalidate: 60 } }
    );
    if (!response.ok) return {};
    const rows = await response.json() as SettingsRow[];
    return Object.fromEntries(rows.map(row => [row.setting_key, row.value]));
  } catch {
    return {};
  }
}

export async function getPublishedThemeId(): Promise<import("@/themes/registry").ThemeId> {
  const settings = config();
  if (!settings) return "assamese";
  try {
    const response = await fetch(
      settings.url + "/rest/v1/cms_public_themes?select=theme_id&is_default=eq.true&limit=1",
      { headers: { apikey: settings.key, Authorization: "Bearer " + settings.key }, cache: "no-store" }
    );
    if (!response.ok) return "assamese";
    const rows = await response.json() as Array<{ theme_id: string }>;
    const themeId = rows[0]?.theme_id;
    return themeId === "assamese" || themeId === "ghibli" || themeId === "bts" || themeId === "rdr2" || themeId === "shawshank"
      ? themeId
      : "assamese";
  } catch {
    return "assamese";
  }
}
