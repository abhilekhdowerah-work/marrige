"use client";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { GAME_IDS,subscribeProgress,getProgressSnapshot,getServerProgressSnapshot,readProgress } from "@/games/engine/progress";
const details:Record<string,{difficulty:string;time:number}>={"love-story-puzzle":{difficulty:"easy",time:5},"find-differences":{difficulty:"medium",time:4},"memory-match":{difficulty:"medium",time:5},"word-hunt":{difficulty:"medium",time:6},"couple-trivia":{difficulty:"easy",time:3},"love-letter":{difficulty:"hard",time:7},"sliding-puzzle":{difficulty:"hard",time:5}};
const icons:Record<string,string>={"love-story-puzzle":"🧩","find-differences":"🔎","memory-match":"💝","word-hunt":"🔤","couple-trivia":"💍","love-letter":"💌","sliding-puzzle":"🖼️"};
export function GameDashboard(){
 const t=useTranslations("Games"),g=useTranslations("GamePlay");
 const snapshot=useSyncExternalStore(subscribeProgress,getProgressSnapshot,getServerProgressSnapshot);
 const progress=snapshot?readProgress():{completed:[],played:0,best:{},badges:[]};
 return <div className="arcade-dashboard">
  <section className="arcade-progress"><div><span className="arcade-stat-label">{t("totalPlayed")}</span><strong>{progress.played}</strong></div><div><span className="arcade-stat-label">{t("completed")}</span><strong>{progress.completed.length}/7</strong></div><div><span className="arcade-stat-label">{t("badges")}</span><strong>{progress.badges.length}</strong></div></section>
  <div className="arcade-grid">{GAME_IDS.map(id=>{const d=details[id],done=progress.completed.includes(id);return <article className={`arcade-card ${done?"is-complete":""}`} key={id}><div className="arcade-card-top"><span className="arcade-icon" aria-hidden="true">{icons[id]}</span>{done&&<span className="arcade-complete">✓ {t("completed")}</span>}</div><h2>{g(id)}</h2><p>{g(id+"Desc")}</p><div className="arcade-meta"><span>{t(d.difficulty)}</span><span>◷ {d.time} {t("minutes")}</span></div><div className="arcade-card-bottom"><span>{t("best")}: {progress.best[id]??"—"}</span><Link className="button-primary" href={`/games/${id}`}>{t("play")}</Link></div></article>})}</div>
  {progress.badges.length>0&&<section className="arcade-badge"><span>🏅</span><div><strong>{g("winBadge")}</strong><p>{g("badgeDescription")}</p></div></section>}
 </div>;
}
