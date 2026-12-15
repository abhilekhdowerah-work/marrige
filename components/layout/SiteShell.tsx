"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Palette } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { LanguageSwitcher } from "@/components/navigation/LanguageSwitcher";
import { WelcomeRsvpGate } from "@/components/wedding/WelcomeRsvpGate";
export function SiteShell({children}:Readonly<{children:React.ReactNode}>){
 const pathname=usePathname(),t=useTranslations("Navigation"),footer=useTranslations("Footer"),isHome=pathname==="/";
 const links=isHome?<><Link href="/story">{t("story")}</Link><Link href="/events">{t("events")}</Link><Link href="/gallery">{t("gallery")}</Link><Link href="/games">{t("games")}</Link></>:<>
 <Link href="/">{t("home")}</Link><Link href="/themes"><Palette size={15} aria-hidden="true"/> {t("themes")}</Link><Link href="/invitation">{t("invitation")}</Link><Link href="/story">{t("story")}</Link><Link href="/events">{t("events")}</Link><Link href="/location">{t("location")}</Link><Link href="/rsvp">{t("rsvp")}</Link><Link href="/gallery">{t("gallery")}</Link><Link href="/family">{t("family")}</Link><Link href="/guestbook">{t("guestbook")}</Link><Link href="/games">{t("games")}</Link><Link href="/puzzle">{t("puzzle")}</Link></>;
 return <div className={`site-frame ${isHome?"site-frame-home":""}`}><a className="skip-link" href="#main-content">{t("skipToContent")}</a>
 <header className="site-header"><Link className="site-brand" href="/" aria-label={t("weddingHome")}><Image className="site-brand-logo" src="/images/dummy/logo-placeholder.svg" alt="" width={40} height={40} priority/>{!isHome&&<span>{t("weddingHome")}</span>}</Link>
 <nav className="site-nav" aria-label={t("main")}>{links}{isHome&&<Link className="site-nav-invitation" href="/invitation">{t("invitation")}</Link>}</nav>
 <div className="site-preferences"><LanguageSwitcher/>{!isHome&&<ThemeSwitcher/>}</div>
 <details className="mobile-nav"><summary aria-label={t("main")}>{t("menu")}</summary><nav aria-label={t("main")}>{links}<Link href="/invitation">{t("invitation")}</Link><Link href="/family">{t("family")}</Link><Link href="/guestbook">{t("guestbook")}</Link></nav></details></header>
 <AnimatePresence mode="wait" initial={false}><motion.div key={pathname} className="route-stage" initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-7}} transition={{duration:.22}}>{children}</motion.div></AnimatePresence>
 {!isHome&&<footer className="site-footer"><span>{footer("madeWithLove")}</span><span aria-hidden="true">✦</span><span>{footer("forGuests")}</span></footer>}<WelcomeRsvpGate/></div>;
}