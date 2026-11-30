"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";

type Photo = { id:string; image:string; caption:string; shape:string };
export function LightboxGallery({ photos }: { photos:Photo[] }) {
  const t=useTranslations("Gallery");
  const [active,setActive]=useState<number|null>(null);
  const close=useCallback(()=>setActive(null),[]);
  const move=useCallback((step:number)=>setActive((current)=>current===null?null:(current+step+photos.length)%photos.length),[photos.length]);
  useEffect(()=>{ if(active===null)return; const key=(e:KeyboardEvent)=>{if(e.key==="Escape")close();if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1)};window.addEventListener("keydown",key);document.body.style.overflow="hidden";return()=>{window.removeEventListener("keydown",key);document.body.style.overflow=""}},[active,close,move]);
  return <>
    <div className="masonry-gallery">{photos.map((photo,index)=><button className={`masonry-item ${photo.shape}`} key={photo.id} onClick={()=>setActive(index)} aria-label={t("openImage")}><Image src={photo.image} alt={photo.caption} width={900} height={1100} /><span>{photo.caption}</span></button>)}</div>
    {active!==null&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={t("title")} onClick={close}>
      <button className="lightbox-close" onClick={close} aria-label={t("close")}><X/></button>
      <button className="lightbox-prev" onClick={e=>{e.stopPropagation();move(-1)}} aria-label={t("previous")}><ChevronLeft/></button>
      <figure onClick={e=>e.stopPropagation()}><Image src={photos[active].image} alt={photos[active].caption} width={1400} height={1100} priority/><figcaption>{photos[active].caption}</figcaption></figure>
      <button className="lightbox-next" onClick={e=>{e.stopPropagation();move(1)}} aria-label={t("next")}><ChevronRight/></button>
    </div>}
  </>;
}
