"use client";
import { useEffect,useState } from "react";
import { useTranslations } from "next-intl";
type Entry={id:string;name:string;message:string};
export function GuestbookEntries(){
 const t=useTranslations("Guestbook");
 const [entries,setEntries]=useState<Entry[]>([]);
 useEffect(()=>{
  let active=true;
  const load=async()=>{try{const response=await fetch("/api/wedding-submissions");const result=await response.json();if(active&&response.ok)setEntries(result.entries??[])}catch{/* Guestbook remains usable with its sample wishes if the mock API is unavailable. */}};
  load();
  const refresh=()=>load();
  window.addEventListener("wedding-guestbook-updated",refresh);
  return()=>{active=false;window.removeEventListener("wedding-guestbook-updated",refresh)};
 },[]);
 const samples=[{id:"sample-1",name:t("sampleOneName"),message:t("sampleOneMessage")},{id:"sample-2",name:t("sampleTwoName"),message:t("sampleTwoMessage")}];
 return <div className="guestbook-entries">{[...entries,...samples].map(entry=><article className="guestbook-entry" key={entry.id}><span aria-hidden="true">“</span><p>{entry.message}</p><h3>{entry.name}</h3></article>)}</div>;
}
