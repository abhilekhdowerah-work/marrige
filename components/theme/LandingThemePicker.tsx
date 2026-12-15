"use client";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { themeList } from "@/themes/registry";
import { useTheme } from "@/components/theme/ThemeProvider";
export function LandingThemePicker(){
 const {themeId,setTheme}=useTheme(),t=useTranslations("Themes");
 return <div className="landing-theme-options">{themeList.filter(theme=>["assamese","ghibli","bts","shawshank"].includes(theme.id)).map(theme=><button type="button" key={theme.id} className={`landing-theme-option ${themeId===theme.id?"is-active":""}`} onClick={()=>setTheme(theme.id)} aria-pressed={themeId===theme.id}><span className={`landing-theme-art ${theme.background.className}`}><span className="landing-theme-sun"/><span className="landing-theme-horizon"/></span><span className="landing-theme-name">{t(`${theme.id}.name`).replace("Studio ","").replace(" Inspired","")}</span>{themeId===theme.id&&<span className="landing-theme-check"><Check size={11}/></span>}</button>)}</div>;
}