import type { CSSProperties } from "react";

export type WallpaperPattern = "study" | "clouds" | "waves" | "leaves" | "flowers" | "orbits" | "speech" | "night-doodles" | "neon" | "hearts" | "coffee" | "planes" | "music" | "cats" | "citrus" | "sketch" | "city";
type ThemeDefinition<Id extends string = string> = {
  id: Id;
  label: string;
  category: "Scenes" | "Doodles" | "Classic";
  accent: string;
  companion: string;
  pattern?: WallpaperPattern;
  image?: string;
  dark?: boolean;
};
const pattern = <Id extends string>(id: Id, label: string, accent: string, companion: string, kind: WallpaperPattern, dark = false, category: ThemeDefinition["category"] = "Doodles"): ThemeDefinition<Id> => ({id,label,accent,companion,pattern:kind,dark,category});
const scene = <Id extends string>(id: Id, label: string, accent: string, companion: string, dark = false): ThemeDefinition<Id> => ({id,label,accent,companion,image:`/chat-wallpapers/${id}.webp`,dark,category:"Scenes"});

export const chatThemes = [
  pattern("violet","Violet notes","#8855d9","#c591ee","study",false,"Classic"),
  pattern("lavender","Lavender mist","#9473cc","#c5b9ed","clouds",false,"Classic"),
  pattern("ocean","Ocean lines","#178caa","#5bbfb6","waves",false,"Classic"),
  pattern("sage","Sage garden","#56866d","#9ebd83","leaves",false,"Classic"),
  pattern("rose","Rose petals","#bc5a87","#e7aac4","flowers",false,"Classic"),
  pattern("midnight","Midnight orbit","#7183ca","#b299e1","orbits",true,"Classic"),
  scene("deep-sea","Turquoise sea","#078c99","#69d9ce"),
  scene("cloud-nine","Cloud nine","#4e91ca","#add8fa"),
  scene("midnight-clouds","Clouds after dark","#3d6f9b","#96b9cf",true),
  scene("blue-nebula","Blue nebula","#0b849c","#68c5d6",true),
  scene("rose-tide","Pink shoreline","#ce83a2","#65c4cf"),
  scene("pink-pals","Pink little pals","#c98199","#f0bfca"),
  scene("forest-hush","Forest hush","#287d6e","#88b9a4",true),
  scene("lavender-peaks","Lavender peaks","#8b74bd","#cfabd1"),
  pattern("little-thoughts","Little thoughts","#82909a","#bcc5ce","speech"),
  pattern("after-hours","After hours","#bbc3ca","#f3f5f7","night-doodles",true),
  pattern("study-club","Study club","#a27a49","#d4b57f","study"),
  pattern("neon-notes","Neon signals","#70cfe8","#bc9cfa","neon",true),
  pattern("botanical-ink","Botanical ink","#528b71","#a6c3a6","leaves"),
  pattern("candy-hearts","Candy hearts","#d680a0","#e4b3cb","hearts"),
  pattern("coffee-break","Coffee break","#a27a61","#ccb091","coffee"),
  pattern("paper-planes","Paper planes","#5797c2","#94c6dd","planes"),
  pattern("music-room","Music room","#a48bda","#deacd2","music",true),
  pattern("moon-cats","Moon cats","#a08fca","#dbcce9","cats"),
  pattern("citrus-grove","Citrus grove","#c68b35","#8ca35e","citrus"),
  pattern("tidal-sketch","Tidal sketch","#5497a0","#8bc7c3","waves"),
  pattern("sketchbook","Sketchbook","#8792a5","#bac5d4","sketch"),
  pattern("city-lights","City lights","#8a9bd0","#e1b588","city",true),
  pattern("soft-orbits","Soft orbits","#b19bd0","#d9b9dc","orbits"),
  pattern("daydream","Daydream","#81b1d4","#e7bdcf","clouds"),
] as const;

export type ChatTheme = typeof chatThemes[number]["id"];
export const themeById = (id: string | undefined): ThemeDefinition<ChatTheme> => chatThemes.find(theme => theme.id === id) ?? chatThemes[0];

/** Only trusted catalog colors/asset paths enter these CSS variables. */
export function chatThemeStyle(id: string | undefined): CSSProperties {
  const theme = themeById(id);
  return {
    "--chat-accent":theme.accent,
    "--chat-companion":theme.companion,
    "--chat-canvas-light":theme.dark ? "#11141b" : `color-mix(in srgb, ${theme.accent} 7%, #fcfbff)`,
    "--chat-canvas-dark":`color-mix(in srgb, ${theme.accent} 9%, #111019)`,
    "--chat-own-light":`color-mix(in srgb, ${theme.accent} 20%, #fff)`,
    "--chat-own-dark":`color-mix(in srgb, ${theme.accent} 30%, #201829)`,
    "--chat-other-light":"#ffffffed",
    "--chat-other-dark":"#24212eef",
    "--chat-own-ink-light":"#231b32",
    "--chat-own-ink-dark":"#f8f5ff",
  } as CSSProperties;
}
