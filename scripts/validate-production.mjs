import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
const root = process.cwd();
const required = [
 "app/sitemap.ts","app/robots.ts","app/icon.svg","app/[locale]/opengraph-image.tsx","app/[locale]/twitter-image.tsx","app/api/wedding-submissions/route.ts",
 "supabase/migrations/202612010001_wedding_submissions.sql",
 "app/[locale]/page.tsx","app/[locale]/[section]/page.tsx",
 "app/[locale]/games/page.tsx","app/[locale]/games/[game]/page.tsx",
 "components/layout/SiteShell.tsx","components/theme/ThemeProvider.tsx",
 "components/navigation/LanguageSwitcher.tsx","components/wedding/SubmissionForm.tsx",
 "components/wedding/GuestbookEntries.tsx","components/wedding/LightboxGallery.tsx",
 "components/games/GameDashboard.tsx","components/games/GameArena.tsx"
];
const missing=required.filter(path=>!existsSync(join(root,path)));
if(missing.length)throw new Error("Missing production files: "+missing.join(", "));
const locales=["en","as","hi","sa"],themeIds=["assamese","ghibli","bts","rdr2","shawshank"];
const registry=readFileSync(join(root,"themes/registry.ts"),"utf8");
for(const id of themeIds)if(!registry.includes(`"${id}"`))throw new Error("Missing theme "+id);
for(const locale of locales){const messages=JSON.parse(readFileSync(join(root,`i18n/messages/${locale}.json`),"utf8"));if(!messages.Navigation?.menu)throw new Error(locale+" missing mobile menu translation");if(!messages.RSVP?.storageTemporary||!messages.Guestbook?.storageTemporary)throw new Error(locale+" missing temporary storage warning")}
const wedding=readFileSync(join(root,"config/wedding.ts"),"utf8");
for(const [,asset] of wedding.matchAll(/"([^"]+\.svg)"/g)){if(asset.startsWith("/images/")&&!existsSync(join(root,"public",asset.slice(1))))throw new Error("Missing wedding asset "+asset)}
const api=readFileSync(join(root,"app/api/wedding-submissions/route.ts"),"utf8");
if(!api.includes("SUPABASE_SERVICE_ROLE_KEY")||!api.includes('process.env.NODE_ENV === "production"'))throw new Error("Production submissions must use persistent storage or fail closed.");
console.log(`Validated ${required.length} integration files, ${locales.length} locales × ${themeIds.length} themes, and referenced wedding artwork.`);
