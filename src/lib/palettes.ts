// Two kinds of theme share one setting (<html data-palette="…">):
//  - colors: just a palette. Generated alongside the CSS in globals.css.
//  - scenes: a palette plus illustrated backdrop, font, card shapes and stickers.
//    Tokens live in scenes.css, artwork in components/scenes.
// Keep the preview colors here in sync with the CSS.
export const PALETTES = [
  { id: "sage", name: "Sage & Cream", light: { bg: "#f1e8c7", accent: "#9ca764", deep: "#5b6830" }, dark: { bg: "#161910", accent: "#9ca764", deep: "#bcc883" } },
  { id: "blush", name: "Blush & Ivory", light: { bg: "#fcf1ef", accent: "#eaa9b2", deep: "#a0465a" }, dark: { bg: "#1d1416", accent: "#eaa9b2", deep: "#f2bcc4" } },
  { id: "lavender", name: "Lavender & Mist", light: { bg: "#f4f1fb", accent: "#bcabe8", deep: "#6a4fb3" }, dark: { bg: "#16131f", accent: "#bcabe8", deep: "#d0c3f4" } },
  { id: "sky", name: "Sky & Cloud", light: { bg: "#eef5fa", accent: "#a3cdea", deep: "#2c6a94" }, dark: { bg: "#10171d", accent: "#a3cdea", deep: "#bcddf3" } },
  { id: "peach", name: "Peach & Sand", light: { bg: "#fcf2e8", accent: "#f4ba98", deep: "#9e5328" }, dark: { bg: "#1c1510", accent: "#f4ba98", deep: "#f7cdb3" } },
  { id: "mint", name: "Mint & Linen", light: { bg: "#eef7f2", accent: "#a5dac5", deep: "#2b725b" }, dark: { bg: "#101a16", accent: "#a5dac5", deep: "#c0e7d7" } },
] as const;

/** `light`/`dark` are the preview backgrounds; `burst` colors the confetti when you check something off. */
export const SCENES = [
  { id: "flowers", name: "Wildflowers", light: "linear-gradient(#fff3ee, #dcecc4)", dark: "linear-gradient(#17152e, #23344a)", burst: ["#f0708c", "#f9c74f", "#b48be0", "#ffffff", "#ff9b71"] },
  { id: "desert", name: "Desert Mirage", light: "linear-gradient(#fdebd0, #f3ab74)", dark: "linear-gradient(#1b1233, #5a2c5c)", burst: ["#e2703a", "#f6b756", "#4f8a6d", "#c94f6d", "#f9dfb0"] },
  { id: "jungle", name: "Jungle Fever", light: "linear-gradient(#eef6da, #a9d18c)", dark: "linear-gradient(#071710, #14432c)", burst: ["#2f8f4e", "#8fcf5a", "#f5a524", "#f25c54", "#ffe066"] },
  { id: "party", name: "Party Time", light: "linear-gradient(#fff2fa, #ffd9ec)", dark: "linear-gradient(#1c0f31, #43206b)", burst: ["#ff5fa2", "#ffd23f", "#3ec9e6", "#8f6bff", "#4fd68a"] },
  { id: "club", name: "Club 2AM", light: "linear-gradient(120deg, #f6ecff, #d9f3fb 50%, #ffe3f4)", dark: "linear-gradient(#08060f, #2c0a45)", burst: ["#ff3fd0", "#27e0ff", "#9b5cff", "#ffffff", "#f5ff5c"] },
  { id: "gym", name: "Leg Day", light: "linear-gradient(#f0f0eb, #cfd0c9)", dark: "linear-gradient(#111211, #2a2c28)", burst: ["#d4ff3a", "#ff5630", "#ffffff", "#2d7ff9", "#ffc400"] },
  { id: "ocean", name: "Under the Sea", light: "linear-gradient(#e6fafa, #86d6dd)", dark: "linear-gradient(#06182b, #0a3c56)", burst: ["#ffffff", "#8be4ee", "#ff8f70", "#ffd166", "#5fb7ff"] },
  { id: "arcade", name: "Arcade", light: "linear-gradient(#e3f1ff, #a9d6ff)", dark: "linear-gradient(#0c0a1f, #2a1458)", burst: ["#ff4d6d", "#ffd23f", "#3ddc84", "#4d9dff", "#b76bff"] },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];
export type PaletteId = (typeof PALETTES)[number]["id"] | SceneId;
export const PALETTE_IDS: readonly PaletteId[] = [...PALETTES, ...SCENES].map((p) => p.id);
export const DEFAULT_PALETTE: PaletteId = "sage";

export const getScene = (id: PaletteId) => SCENES.find((s) => s.id === id) ?? null;
