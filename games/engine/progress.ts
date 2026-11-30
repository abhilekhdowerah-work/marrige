export const GAME_IDS=["love-story-puzzle","find-differences","memory-match","word-hunt","couple-trivia","love-letter","sliding-puzzle"] as const;
export type GameId=typeof GAME_IDS[number];
export type GameProgress={completed:string[];played:number;best:Record<string,number>;badges:string[]};
export const EMPTY_PROGRESS:GameProgress={completed:[],played:0,best:{},badges:[]};
const STORAGE_KEY="marrige:game-progress:v1";
const EVENT_NAME="marrige-game-progress";
export function readProgress():GameProgress{
 if(typeof window==="undefined")return EMPTY_PROGRESS;
 try{const raw=window.localStorage.getItem(STORAGE_KEY);if(!raw)return EMPTY_PROGRESS;const value=JSON.parse(raw) as Partial<GameProgress>;return {completed:Array.isArray(value.completed)?value.completed:[],played:Number(value.played)||0,best:value.best&&typeof value.best==="object"?value.best:{},badges:Array.isArray(value.badges)?value.badges:[]}}catch{return EMPTY_PROGRESS}
}
export function subscribeProgress(callback:()=>void){if(typeof window==="undefined")return()=>{};window.addEventListener("storage",callback);window.addEventListener(EVENT_NAME,callback);return()=>{window.removeEventListener("storage",callback);window.removeEventListener(EVENT_NAME,callback)}}
export function getProgressSnapshot(){if(typeof window==="undefined")return "";return window.localStorage.getItem(STORAGE_KEY)??""}
export function getServerProgressSnapshot(){return ""}
export function recordGameStarted(){const current=readProgress();const next:GameProgress={...current,played:current.played+1};window.localStorage.setItem(STORAGE_KEY,JSON.stringify(next));window.dispatchEvent(new Event(EVENT_NAME))}\nexport function saveGameResult(id:GameId,score:number){const current=readProgress();const next:GameProgress={completed:current.completed.includes(id)?current.completed:[...current.completed,id],played:current.played,best:{...current.best,[id]:Math.max(current.best[id]??0,score)},badges:current.badges.includes("first-win")?current.badges:[...current.badges,"first-win"]};window.localStorage.setItem(STORAGE_KEY,JSON.stringify(next));window.dispatchEvent(new Event(EVENT_NAME))}
