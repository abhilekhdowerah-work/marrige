export type ThemeId = "assamese" | "ghibli" | "bts" | "rdr2" | "shawshank";

export type WeddingTheme = {
  id: ThemeId;
  name: string;
  tagline: string;
  description: string;
  palette: { background: string; surface: string; text: string; muted: string; primary: string; accent: string; border: string };
  fonts: { display: string; body: string };
  background: { className: string; description: string };
  components: { button: string; card: string; navigation: string; invitation: string };
  animation: { duration: number; easing: string; ambient: boolean; pageTransition: boolean };
  decorations: { motif: string; assets: readonly string[] };
};

export const themes = {
  assamese: {
    id: "assamese", name: "Assamese Traditional", tagline: "Silk, heritage & celebration",
    description: "Muga-inspired warmth, ivory, vermilion and heirloom gold, with woven borders and festive motifs.",
    palette: { background: "#fbf5e9", surface: "#fffaf1", text: "#422b25", muted: "#8b7162", primary: "#9d302e", accent: "#c69a45", border: "#e5d2ad" },
    fonts: { display: '"Noto Serif Bengali", "Noto Serif", Georgia, serif', body: '"Noto Sans Bengali", "Noto Sans", sans-serif' },
    background: { className: "theme-bg-assamese", description: "Subtle woven silk and jaapi-inspired geometry" },
    components: { button: "heritage", card: "woven", navigation: "ivory", invitation: "ceremonial" },
    animation: { duration: 0.45, easing: "ease-out", ambient: true, pageTransition: true },
    decorations: { motif: "woven-gamosa", assets: ["CSS woven border", "CSS jaapi geometry", "CSS xorai silhouette"] }
  },
  ghibli: {
    id: "ghibli", name: "Studio Ghibli Inspired", tagline: "A little wonder in every moment",
    description: "A gentle storybook mood with sky blue, meadow green, cloud-soft surfaces and floating light.",
    palette: { background: "#edf6f2", surface: "#fbfff9", text: "#29443e", muted: "#718d83", primary: "#528b78", accent: "#e5b86a", border: "#cfe2d8" },
    fonts: { display: '"Georgia", "Times New Roman", serif', body: '"Trebuchet MS", sans-serif' },
    background: { className: "theme-bg-ghibli", description: "Layered sky, cloud and meadow gradients" },
    components: { button: "meadow", card: "storybook", navigation: "cloud", invitation: "storybook" },
    animation: { duration: 0.8, easing: "ease-in-out", ambient: true, pageTransition: true },
    decorations: { motif: "cloud-meadow", assets: ["CSS drifting clouds", "CSS firefly lights", "CSS meadow gradients"] }
  },
  bts: {
    id: "bts", name: "BTS Inspired", tagline: "Under the same starlight",
    description: "A dreamy purple night sky, lavender glow and concert-light accents, without logos or official artwork.",
    palette: { background: "#100e25", surface: "#211c3c", text: "#f7f0ff", muted: "#b6a9d1", primary: "#9b78d6", accent: "#e2b6f3", border: "#4b3c70" },
    fonts: { display: '"Georgia", "Times New Roman", serif', body: '"Trebuchet MS", sans-serif' },
    background: { className: "theme-bg-bts", description: "CSS star field and soft violet lighting" },
    components: { button: "starlight", card: "glass", navigation: "midnight", invitation: "constellation" },
    animation: { duration: 0.65, easing: "ease-in-out", ambient: true, pageTransition: true },
    decorations: { motif: "constellation", assets: ["CSS star field", "CSS concert glow", "CSS orbit accents"] }
  },
  rdr2: {
    id: "rdr2", name: "Red Dead Redemption 2 Inspired", tagline: "A love written in the wild",
    description: "A frontier-inspired palette of parchment, tobacco brown and dusty sunset, with vintage print details.",
    palette: { background: "#eee2cc", surface: "#f7edda", text: "#38271e", muted: "#80654f", primary: "#8c3e26", accent: "#c47a3d", border: "#cdb797" },
    fonts: { display: '"Rockwell", "Georgia", serif', body: '"Georgia", serif' },
    background: { className: "theme-bg-rdr2", description: "Aged-paper grain and sunset-toned gradients" },
    components: { button: "frontier", card: "parchment", navigation: "wood", invitation: "wanted-poster" },
    animation: { duration: 0.5, easing: "ease-out", ambient: false, pageTransition: true },
    decorations: { motif: "western-engraving", assets: ["CSS paper grain", "CSS engraved borders", "CSS sunset wash"] }
  },
  shawshank: {
    id: "shawshank", name: "Shawshank Redemption Philosophy", tagline: "A promise beneath an open sky",
    description: "A reflective cinematic palette of slate blue, warm paper and sunlight, focused on hope and new beginnings.",
    palette: { background: "#e9eef0", surface: "#f8f7f1", text: "#263943", muted: "#71818a", primary: "#456b7c", accent: "#c69a5c", border: "#cbd6d8" },
    fonts: { display: '"Palatino Linotype", "Book Antiqua", Georgia, serif', body: '"Georgia", serif' },
    background: { className: "theme-bg-shawshank", description: "Soft cinematic sky and sunlight gradients" },
    components: { button: "hope", card: "letter", navigation: "slate", invitation: "letterpress" },
    animation: { duration: 0.7, easing: "ease-in-out", ambient: true, pageTransition: true },
    decorations: { motif: "sunbeam-letter", assets: ["CSS sunbeam", "CSS paper letter", "CSS horizon glow"] }
  }
} satisfies Record<ThemeId, WeddingTheme>;

export const themeList = Object.values(themes);
export const DEFAULT_THEME: ThemeId = "assamese";
