import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { weddingContent } from "@/config/wedding";
import { PrintableInvitation } from "@/components/wedding/PrintableInvitation";
import { LightboxGallery } from "@/components/wedding/LightboxGallery";
import { SubmissionForm } from "@/components/wedding/SubmissionForm";
import { GuestbookEntries } from "@/components/wedding/GuestbookEntries";
import { Link } from "@/i18n/navigation";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

const sections={story:"Story",invitation:"Invitation",events:"Events",gallery:"Gallery",family:"Family",rsvp:"RSVP",location:"Location",guestbook:"Guestbook",games:"Games",puzzle:"Puzzle"} as const;
type Section=keyof typeof sections;
export async function generateMetadata({params}:{params:Promise<{locale:string;section:string}>}):Promise<Metadata>{
 const {locale,section}=await params;
 if(!(section in sections))return {};
 const t=await getTranslations({locale,namespace:sections[section as Section]});
 const title=t("title"),description=t("intro");
 return {title,description,alternates:{canonical:`/${locale}/${section}`},openGraph:{title,description,type:"website",siteName:siteConfig.name,url:`/${locale}/${section}`,images:[{url:"/images/dummy/hero.svg",width:900,height:560,alt:description}]},twitter:{card:"summary_large_image",title,description,images:["/images/dummy/hero.svg"]}};
}

export function generateStaticParams(){return Object.keys(sections).map(section=>({section}));}

export default async function ContentSectionPage({params}:{params:Promise<{locale:string;section:string}>}){
 const {locale,section}=await params;
 if(!(section in sections))notFound();
 const key=section as Section;
 const t=await getTranslations({locale,namespace:sections[key]});
 const date=(value:string)=>new Intl.DateTimeFormat(locale,{dateStyle:"long",timeZone:"Asia/Kolkata"}).format(new Date(value+"T12:00:00+05:30"));
 const storyKey=(id:string)=>id==="first-date"?"firstDate":id;
 return <main id="main-content" className={`content-page section-${key}`}>
  <section className="content-panel">
   <p className="eyebrow">{t("title")}</p><h1>{t("title")}</h1><p className="content-intro">{t("intro")}</p>
   {key==="story"&&<div className="story-timeline">{weddingContent.story.map((item,i)=><article className={`story-moment ${i%2?"reverse":""}`} key={item.id}><div className="story-image"><Image src={item.image} alt={t(storyKey(item.id))} width={900} height={1100} sizes="(max-width: 620px) 100vw, (max-width: 980px) 50vw, 42vw"/></div><div className="story-copy"><span className="story-number">{String(i+1).padStart(2,"0")}</span><h2>{t(storyKey(item.id))}</h2><p>{t(storyKey(item.id)+"Text")}</p></div></article>)}</div>}
   {key==="invitation"&&<PrintableInvitation/>}
   {key==="events"&&<><p className="timeline-label">{t("timeline")}</p><div className="event-timeline">{weddingContent.events.map((event,i)=><article className="event-card" key={event.id}><div className="event-marker">{String(i+1).padStart(2,"0")}</div><div><p className="event-date">{date(event.date)} · {event.time}</p><h2>{t(event.id)}</h2><p>{t(event.descriptionKey)}</p><p className="event-venue">{event.venue}</p></div></article>)}</div></>}
   {key==="gallery"&&<LightboxGallery photos={weddingContent.gallery.map(item=>({...item,caption:t(item.captionKey)}))}/>}
   {key==="family"&&<div className="family-groups">{(["bride","groom"] as const).map(side=><section className="family-group" key={side}><h2>{t(side+"Family")}</h2><div className="family-grid">{weddingContent.families[side].map(member=><article className="family-card" key={member.id}><Image src={member.image} alt={member.name} width={480} height={560} sizes="(max-width: 620px) 110px, (max-width: 980px) 30vw, 220px"/><div><p className="family-relation">{t(member.relation==="Parents"?"parents":"lovedOnes")}</p><h3>{member.name}</h3><p>{t(member.bioKey)}</p></div></article>)}</div></section>)}</div>}
   {key==="rsvp"&&<><SubmissionForm mode="rsvp" maxAttendees={weddingContent.rsvp.maxAttendees}/><p className="storage-note">{t("deadline")}: {date(weddingContent.rsvp.deadline)}</p></>}
   {key==="location"&&<div className="location-layout"><div className="location-card"><span className="location-pin" aria-hidden="true">⌖</span><h2>{weddingContent.wedding.venue}</h2><p>{weddingContent.wedding.address}</p><p>{weddingContent.wedding.dateLabel} · {weddingContent.wedding.time}</p><a className="button-primary" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(weddingContent.wedding.mapQuery)}`} target="_blank" rel="noreferrer">{t("directions")}</a></div><div className="map-placeholder"><div className="map-placeholder-mark">✦</div><p>{t("mapNote")}</p></div><div className="location-contact"><h3>{t("contact")}</h3><a href={`mailto:${weddingContent.familiesContact.email}`}>{weddingContent.familiesContact.email}</a><a href={`tel:${weddingContent.familiesContact.phone.replaceAll(" ","")}`}>{weddingContent.familiesContact.phone}</a></div></div>}
   {key==="guestbook"&&<><GuestbookEntries/><SubmissionForm mode="guestbook"/></>}
   {key==="games"&&<div className="content-card"><p>{t("comingSoon")}</p><Link className="button-primary" href="/puzzle">{t("play")}</Link></div>}
   {key==="puzzle"&&<div className="content-card puzzle-preview"><p>{t("instructions")}</p><div className="puzzle-grid" aria-label={t("instructions")}>{weddingContent.gallery.slice(0,4).map((item)=><div key={item.id}><Image src={item.image} alt="" width={220} height={220}/></div>)}</div><p>{t("hint")}</p></div>}
  </section>
 </main>;
}
