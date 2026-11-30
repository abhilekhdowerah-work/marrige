import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { GameDashboard } from "@/components/games/GameDashboard";
import { siteConfig } from "@/config/site";
export async function generateMetadata({params}:{params:Promise<{locale:string}>}):Promise<Metadata>{
 const {locale}=await params;const t=await getTranslations({locale,namespace:"Games"});
 return {title:t("title"),description:t("intro"),alternates:{canonical:`/${locale}/games`},openGraph:{title:t("title"),description:t("intro"),siteName:siteConfig.name,type:"website",images:["/images/dummy/hero.svg"]}};
}
export default async function GamesPage(){const t=await getTranslations("Games");return <main id="main-content" className="content-page games-page"><section className="content-panel"><p className="eyebrow">{t("title")}</p><h1>{t("title")}</h1><p className="content-intro">{t("intro")}</p><GameDashboard/></section></main>}
