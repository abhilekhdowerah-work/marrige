"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Palette } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

export function SiteShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  return (
    <div className="site-frame">
      <header className="site-header">
        <Link className="site-brand" href="/" aria-label="Wedding home">
          <span className="site-brand-mark"><Heart size={16} fill="currentColor" /></span>
          <span>Our Wedding</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link href="/">Home</Link>
          <Link href="/themes"><Palette size={15} /> Themes</Link>
        </nav>
        <ThemeSwitcher />
      </header>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={pathname} className="route-stage" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -7 }} transition={{ duration: 0.22 }}>
          {children}
        </motion.div>
      </AnimatePresence>
      <footer className="site-footer"><span>Made with love</span><span aria-hidden="true">✦</span><span>For our favourite people</span></footer>
    </div>
  );
}
