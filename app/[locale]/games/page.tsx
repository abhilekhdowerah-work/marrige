import { getTranslations } from "next-intl/server";
import { GameDashboard } from "@/components/games/GameDashboard";
export default async function GamesPage(){const t=await getTranslations("Games");return <main className="content-page games-page"><section className="content-panel"><p className="eyebrow">{t("title")}</p><h1>{t("title")}</h1><p className="content-intro">{t("intro")}</p><GameDashboard/></section></main>}
