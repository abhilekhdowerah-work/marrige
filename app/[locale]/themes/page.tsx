import { ThemeGallery } from "@/components/theme/ThemeGallery";

export const metadata = {
  title: "Choose a theme",
  description: "Explore five visual stories and choose the look for our wedding website."
};

export default function ThemesPage() {
  return (
    <main className="theme-page">
      <section className="theme-page-intro">
        <p className="eyebrow"><span /> A little world of our own</p>
        <h1>Choose the feeling<br /><em>of our celebration.</em></h1>
        <p>Five visual stories. One wedding. Explore each atmosphere and make it yours.</p>
        <div className="theme-page-note">Hover or focus a card to preview its colours across the page. Select it to keep that theme.</div>
      </section>
      <ThemeGallery />
    </main>
  );
}
