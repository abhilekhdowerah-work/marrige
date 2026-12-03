import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { SiteShell } from "@/components/layout/SiteShell";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";
import { getPublishedThemeId } from "@/lib/cms/public";
import "../globals.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: { default: t("title"), template: t("titleTemplate") },
    description: t("description"),
    metadataBase: new URL(siteConfig.url),
    alternates: { canonical: `/${locale}` },
    openGraph: { title: t("title"), description: t("description"), type: "website", siteName: siteConfig.name, url: `/${locale}`, locale: locale },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description") },
    robots: { index: true, follow: true }
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params
}: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();
  const publishedTheme = await getPublishedThemeId();

  return (
    <NextIntlClientProvider messages={messages}>
      <ThemeProvider initialTheme={publishedTheme}>
        <SiteShell>{children}</SiteShell>
      </ThemeProvider>
    </NextIntlClientProvider>
  );
}
