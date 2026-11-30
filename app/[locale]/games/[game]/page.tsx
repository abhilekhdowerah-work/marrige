import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { GameArena } from "@/components/games/GameArena";
import { GAME_IDS,type GameId } from "@/games/engine/progress";
export default async function GamePage({params}:{params:Promise<{locale:string;game:string}>}){
 const {game}=await params;
 if(!GAME_IDS.includes(game as GameId))notFound();
 const t=await getTranslations("GamePlay");
 return <main className="content-page games-page"><section className="content-panel game-panel"><p className="eyebrow">{t("love-story-puzzle")}</p><GameArena key={game} game={game as GameId}/></section></main>;
}
