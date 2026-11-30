import { readFileSync } from "node:fs";
const locales=["en","as","hi","sa"];
const ids=["love-story-puzzle","find-differences","memory-match","word-hunt","couple-trivia","love-letter","sliding-puzzle"];
const required=["love-story-puzzleDesc","find-differencesDesc","memory-matchDesc","word-huntDesc","couple-triviaDesc","love-letterDesc","sliding-puzzleDesc","love-story-puzzleHelp","find-differencesHelp","memory-matchHelp","word-huntHelp","couple-triviaHelp","love-letterHelp","sliding-puzzleHelp","wordLove","wordWedding","wordFamily","wordTogether","wordForever","wordAssamese","wordSanskrit","winBadge","badgeDescription","puzzleTile","differenceSpot"];
const catalogs=Object.fromEntries(locales.map(locale=>[locale,JSON.parse(readFileSync(new URL(`../i18n/messages/${locale}.json`,import.meta.url),"utf8"))]));
for(const locale of locales){
 const game=catalogs[locale].GamePlay;
 for(const id of ids)for(const key of [id,id+"Desc",id+"Help"])if(!game?.[key])throw new Error(`${locale}: missing GamePlay.${key}`);
 for(const key of required)if(!game?.[key])throw new Error(`${locale}: missing GamePlay.${key}`);
 for(const key of ["title","intro","play","difficulty","time","best","completed","played","progress","totalPlayed","badges","easy","medium","hard","minutes","start","back","replay","pause","resume","instructions","score","moves","finish","choose","levels","reset","next","submit","found","remaining"])if(!catalogs[locale].Games?.[key])throw new Error(`${locale}: missing Games.${key}`);
}
const source=readFileSync(new URL("../games/engine/progress.ts",import.meta.url),"utf8");
for(const id of ids)if(!source.includes(`"${id}"`))throw new Error(`Game registry is missing ${id}`);
console.log(`Validated ${ids.length} games across ${locales.length} locales.`);
