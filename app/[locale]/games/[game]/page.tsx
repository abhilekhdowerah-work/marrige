import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { GameArena } from "@/components/games/GameArena";
import { GAME_IDS,type GameId } from "@/games/engine/progress";
import { siteConfig } from "@/config/site";
export async function generateMetadata({params}:{params:Promise<{locale:string;game:string}>}):Promise<Metadata>{
 const {locale,game}=await params;if(!GAME_IDS.includes(game as GameId))return {};
 const g=await getTranslations({locale,namespace:"GamePlay"});const title=g(game),description=g(game+"Desc");
 return {title,description,alternates:{canonical:`/${locale}/games/${game}`},openGraph:{title,description,siteName:siteConfig.name,type:"website",images:["/images/dummy/hero.svg"]}};
}
export default async function GamePage({params}:{params:Promise<{locale:string;game:string}>}){
 const {game}=await params;if(!GAME_IDS.includes(game as GameId))notFound();
 const t=await getTranslations("Games");
 return <main id="main-content" className="content-page games-page"><section className="content-panel game-panel"><p className="eyebrow">{t("title")}</p><GameArena key={game} game={game as GameId}/></section></main>;
}
