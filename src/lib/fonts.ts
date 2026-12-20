// Font choices, applied as <html data-heading="…" data-body="…">. The CSS is in
// app/fonts.css and the font files are loaded in app/fonts.ts; keep the ids in sync.
export const HEADING_FONTS = [
  { id: "theme", name: "Theme", css: "var(--theme-display, var(--font-serif))" },
  { id: "classic", name: "Classic", css: "var(--font-serif)" },
  { id: "simple", name: "Simple", css: "var(--font-inter)" },
  { id: "storybook", name: "Storybook", css: "var(--font-flowers)" },
  { id: "handwritten", name: "Handwritten", css: "var(--font-hand)" },
  { id: "script", name: "Script", css: "var(--font-ocean)" },
  { id: "chunky", name: "Chunky", css: "var(--font-jungle)" },
  { id: "bubbly", name: "Bubbly", css: "var(--font-party)" },
  { id: "poster", name: "Poster", css: "var(--font-gym)" },
  { id: "neon", name: "Neon", css: "var(--font-club)" },
  { id: "western", name: "Western", css: "var(--font-desert)" },
  { id: "pixel", name: "Pixel", css: "var(--font-arcade)" },
] as const;

export const BODY_FONTS = [
  { id: "clean", name: "Clean", css: "var(--font-inter)" },
  { id: "rounded", name: "Rounded", css: "var(--font-round)" },
  { id: "bookish", name: "Bookish", css: "var(--font-book)" },
  { id: "handwritten", name: "Handwritten", css: "var(--font-hand)" },
] as const;

export type HeadingFont = (typeof HEADING_FONTS)[number]["id"];
export type BodyFont = (typeof BODY_FONTS)[number]["id"];
