import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Countdown } from "@/components/wedding/Countdown";
import { LandingGuestGreeting } from "@/components/wedding/LandingGuestGreeting";
import { LandingThemePicker } from "@/components/theme/LandingThemePicker";
import { weddingContent } from "@/config/wedding";
import { getPublishedWeddingSettings } from "@/lib/cms/public";
export default async function HomePage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;
 const [home,story,family,events,gallery,guestbook,themes,published]=await Promise.all([getTranslations("HomePage"),getTranslations("Story"),getTranslations("Family"),getTranslations("Events"),getTranslations("Gallery"),getTranslations("Guestbook"),getTranslations("Themes"),getPublishedWeddingSettings()]);
 const couple=typeof published.couple==="object"&&published.couple!==null?published.couple as Record<string,unknown>:{};
 const wedding=typeof published.wedding==="object"&&published.wedding!==null?published.wedding as Record<string,unknown>:{};
 const brideName=typeof couple.brideName==="string"?couple.brideName:weddingContent.couple.brideName;
 const groomName=typeof couple.groomName==="string"?couple.groomName:weddingContent.couple.groomName;
 const weddingDate=typeof wedding.date==="string"?wedding.date:weddingContent.wedding.date;
 const dateLabel=typeof wedding.dateLabel==="string"?wedding.dateLabel:weddingContent.wedding.dateLabel;
 const venue=typeof wedding.venue==="string"?wedding.venue:weddingContent.wedding.venue;
 const address=typeof wedding.address==="string"?wedding.address:weddingContent.wedding.address;
 const eventItems=weddingContent.events.slice(0,3),storyItems=weddingContent.story.slice(0,2),galleryItems=["/images/dummy/gallery-1.svg","/images/dummy/gallery-2.svg","/images/dummy/gallery-3.svg"];
 const formatDate=(value:string)=>new Intl.DateTimeFormat(locale,{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}).format(new Date(value+"T12:00:00+05:30"));
 return <main id="main-content" className="landing-page">
 <section className="landing-hero" aria-label={home("eyebrow")}><Image className="landing-hero-image" src="/images/dummy/hero.png" alt="" width={1600} height={900} priority sizes="100vw"/><div className="landing-hero-wash"/>
 <div className="landing-theme-panel"><p className="landing-panel-title">{themes("choose")}</p><p className="landing-panel-subtitle">{home("exploreThemes")}</p><LandingThemePicker/></div><span className="landing-corner landing-corner-left" aria-hidden="true">❧</span><span className="landing-corner landing-corner-right" aria-hidden="true">❧</span></section>
 <section className="landing-invitation" aria-label={home("invitation")}>
  <div className="landing-invitation-main">
   <div className="landing-invitation-art"><Image src="/images/wedding/couple-placeholder.png" alt="" width={760} height={900} priority={false} sizes="(max-width:760px) 90vw,44vw"/></div>
   <div className="landing-invitation-copy">
    <Image className="landing-emblem-image" src="/images/wedding/ganesha-placeholder.png" alt="" width={88} height={88}/>
    <Image className="landing-invitation-ornament-image" src="/images/wedding/ornament-placeholder.png" alt="" width={300} height={50}/>
    <LandingGuestGreeting/>
    <p className="landing-invitation-message">{home("invitationMessage")}</p>
    <h2>{groomName}<br/><span>&amp;</span><br/>{brideName}</h2>
    <span className="landing-invitation-ornament" aria-hidden="true">✦ ─── ❀ ─── ✦</span>
    <p className="landing-date-line"><span aria-hidden="true">▣</span> {dateLabel} <span aria-hidden="true">◆</span> {venue}, {address}</p>
    <Link className="landing-outline-link" href="/invitation">{home("invitation")} <span aria-hidden="true">→</span></Link>
   </div>
  </div>
  <div className="landing-countdown-band">
   <div className="landing-countdown-intro"><p>{home("countdownHeadline")}</p><em>{home("countdownSubline")}</em></div>
   <Countdown target={weddingDate}/>
   <Image className="landing-countdown-ornament" src="/images/wedding/countdown-decoration-placeholder.png" alt="" width={220} height={220}/>
  </div>
 </section>
 <section className="landing-section landing-story"><div className="landing-section-heading"><p className="landing-overline">{story("title")}</p><Image className="landing-story-divider" src="/images/dummy/story-divider.png" alt="" width={160} height={24}/><h2>{story("beginning")}</h2><p>{story("intro")}</p></div><div className="landing-polaroids">{storyItems.map((item,index)=><article className="landing-polaroid" key={item.id}><Image src={item.image} alt={story(item.id)} width={760} height={900} sizes="(max-width:760px) 90vw,38vw"/></article>)}</div><Link className="landing-outline-link" href="/story">{story("title")} <span aria-hidden="true">→</span></Link></section>
 <section className="landing-section landing-families"><div className="landing-section-heading"><p className="landing-overline">{family("title")}</p><Image className="landing-story-divider" src="/images/dummy/story-divider.png" alt="" width={160} height={24}/><h2>{family("groomFamily")} &amp; {family("brideFamily")}</h2><p>{family("intro")}</p></div><div className="landing-family-grid"><article><div className="landing-family-photo"><Image src="/images/dummy/family-bride-1.svg" alt="" width={650} height={480} sizes="(max-width:760px) 90vw,35vw"/></div><h3>{family("brideFamily")}</h3></article><article><div className="landing-family-photo"><Image src="/images/dummy/family-groom-1.svg" alt="" width={650} height={480} sizes="(max-width:760px) 90vw,35vw"/></div><h3>{family("groomFamily")}</h3></article></div><Link className="landing-pill-link" href="/family">{family("title")} <span aria-hidden="true">→</span></Link></section>
 <section className="landing-section landing-events"><div className="landing-section-heading"><p className="landing-overline">{events("title")}</p><Image className="landing-story-divider" src="/images/dummy/story-divider.png" alt="" width={160} height={24}/><h2>{events("intro")}</h2><p>{events("beginning")}</p></div><div className="landing-event-grid">{eventItems.slice(0,3).map((event,index)=><article className={index===1?"is-featured":""} key={event.id}><Image className="landing-event-image" src={event.image} alt="" width={640} height={180} sizes="(max-width:760px) 90vw, 28vw"/><span className="landing-event-icon" aria-hidden="true">{["♡", "☀", "❀"][index]}</span><h3>{events(event.id)}</h3><p>{formatDate(event.date)} · {event.time}</p><small>{event.venue}</small></article>)}</div><Link className="landing-text-link" href="/events">{events("timeline")} <span aria-hidden="true">→</span></Link></section>
 <section className="landing-memories landing-section"><div className="landing-memories-copy"><p className="landing-overline">{gallery("title")}</p><h2>{gallery("title")}</h2><p>{gallery("intro")}</p><Link className="landing-outline-link" href="/gallery">{gallery("title")} <span aria-hidden="true">→</span></Link></div><div className="landing-memory-stack">{galleryItems.map((src,index)=><Image key={src} src={src} alt={gallery("imageAlt",{number:index+1})} width={420} height={500} sizes="(max-width:760px) 30vw,18vw"/>)}</div></section>
 <section className="landing-fun-band"><div><p className="landing-overline">{home("exploreThemes")}</p><h2>{home("description")}</h2><p>{home("dateLine")}</p></div><Link className="landing-light-link" href="/games">{home("exploreThemes")} <span aria-hidden="true">→</span></Link></section>
 <section className="landing-guestbook landing-section"><div><p className="landing-overline">{guestbook("title")}</p><h2>{guestbook("title")}</h2><p>{guestbook("intro")}</p></div><Link className="landing-outline-link" href="/guestbook">{guestbook("submit")} <span aria-hidden="true">→</span></Link></section><footer className="landing-thanks"><span aria-hidden="true">❧　♡　❧</span><p>{guestbook("intro")}</p><small>{home("dateLine")}</small></footer></main>;
}