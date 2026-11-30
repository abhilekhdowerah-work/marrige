"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";

type Photo = { id:string; image:string; caption:string; shape:string };
export function LightboxGallery({ photos }: { photos:Photo[] }) {
  const t=useTranslations("Gallery");
  const [active,setActive]=useState<number|null>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const close=useCallback(()=>setActive(null),[]);
  const move=useCallback((step:number)=>setActive((current)=>current===null?null:(current+step+photos.length)%photos.length),[photos.length]);
  useEffect(()=>{
    if(active===null)return;
    const previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){e.preventDefault();close();return}
      if(e.key==="ArrowLeft"){e.preventDefault();move(-1);return}
      if(e.key==="ArrowRight"){e.preventDefault();move(1);return}
      if(e.key==="Tab"){
        const dialog=document.querySelector<HTMLElement>(".lightbox");
        const controls=dialog?[...dialog.querySelectorAll<HTMLElement>('button:not([disabled])')]:[];
        if(!controls.length)return;
        const first=controls[0],last=controls[controls.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    };
    window.addEventListener("keydown",key);
    document.body.style.overflow="hidden";
    closeButton.current?.focus();
    return()=>{window.removeEventListener("keydown",key);document.body.style.overflow="";previousFocus?.focus()};
  },[active,close,move]);
  return <>
    <div className="masonry-gallery">{photos.map((photo,index)=><button className={`masonry-item ${photo.shape}`} key={photo.id} onClick={()=>setActive(index)} aria-label={t("imageAlt",{number:index+1})}><Image src={photo.image} alt={photo.caption} width={900} height={1100} sizes="(max-width: 620px) 50vw, (max-width: 980px) 33vw, 25vw" loading="lazy"/><span>{photo.caption}</span></button>)}</div>
    {active!==null&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={t("title")} onClick={close}>
      <button ref={closeButton} className="lightbox-close" onClick={close} aria-label={t("close")}><X/></button>
      <button className="lightbox-prev" onClick={e=>{e.stopPropagation();move(-1)}} aria-label={t("previous")}><ChevronLeft/></button>
      <figure onClick={e=>e.stopPropagation()}><Image src={photos[active].image} alt={photos[active].caption} width={1400} height={1100} sizes="(max-width: 700px) 90vw, 75vw" priority/><figcaption>{photos[active].caption}</figcaption></figure>
      <button className="lightbox-next" onClick={e=>{e.stopPropagation();move(1)}} aria-label={t("next")}><ChevronRight/></button>
    </div>}
  </>;
}
