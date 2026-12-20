"use client";
import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { usePersistentState, writeStored } from "@/hooks/usePersistentState";
import { BODY_FONTS, HEADING_FONTS, type BodyFont, type HeadingFont } from "@/lib/fonts";
import { DEFAULT_PALETTE, PALETTE_IDS, type PaletteId } from "@/lib/palettes";

export type Mode = "light" | "dark" | "system";
const MODES: readonly Mode[] = ["light", "dark", "system"];
const MODE_KEY = "vb-theme";
const PALETTE_KEY = "vb-palette";
const HEADING_KEY = "vb-heading";
const BODY_KEY = "vb-body";
const HEADING_IDS: readonly HeadingFont[] = HEADING_FONTS.map((f) => f.id);
const BODY_IDS: readonly BodyFont[] = BODY_FONTS.map((f) => f.id);

// Runs in <head> before first paint, so the right mode, palette and fonts are on
// <html> before anything renders (no flash).
export const themeInitScript = `(function(){try{var d=document.documentElement;var m=localStorage.getItem("${MODE_KEY}");var dark=m==="dark"||(m!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);d.classList.toggle("dark",dark);d.style.colorScheme=dark?"dark":"light";var p=localStorage.getItem("${PALETTE_KEY}");if(p!=="${DEFAULT_PALETTE}"&&${JSON.stringify(PALETTE_IDS)}.indexOf(p)>-1)d.dataset.palette=p;var h=localStorage.getItem("${HEADING_KEY}");if(h!=="theme"&&${JSON.stringify(HEADING_IDS)}.indexOf(h)>-1)d.dataset.heading=h;var b=localStorage.getItem("${BODY_KEY}");if(b!=="clean"&&${JSON.stringify(BODY_IDS)}.indexOf(b)>-1)d.dataset.body=b;}catch(e){}})()`;

// The DOM (set by the init script, then by our setters) is the source of
// truth for what's currently applied.
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const notify = () => listeners.forEach((l) => l());
const getResolved = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");
const getPalette = () => (document.documentElement.dataset.palette as PaletteId | undefined) ?? DEFAULT_PALETTE;

const systemQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function applyDark(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  notify();
}

interface ThemeState {
  /** What the user chose. */
  mode: Mode;
  /** What's applied right now. */
  resolved: "light" | "dark";
  palette: PaletteId;
  /** "theme" follows the palette; anything else overrides it. */
  heading: HeadingFont;
  body: BodyFont;
  setMode: (m: Mode) => void;
  setPalette: (p: PaletteId) => void;
  setHeading: (f: HeadingFont) => void;
  setBody: (f: BodyFont) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, storeMode] = usePersistentState<Mode>(MODE_KEY, "system", MODES);
  const resolved = useSyncExternalStore(subscribe, getResolved, () => "light" as const);
  const palette = useSyncExternalStore(subscribe, getPalette, () => DEFAULT_PALETTE);

  // In System mode, follow the OS when it switches between light and dark.
  useEffect(() => {
    if (mode !== "system") return;
    const mq = systemQuery();
    const onChange = () => applyDark(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  const setMode = useCallback(
    (m: Mode) => {
      storeMode(m);
      applyDark(m === "dark" || (m === "system" && systemQuery().matches));
    },
    [storeMode],
  );

  const setPalette = useCallback((p: PaletteId) => {
    writeStored(PALETTE_KEY, p);
    const root = document.documentElement;
    if (p === DEFAULT_PALETTE) delete root.dataset.palette;
    else root.dataset.palette = p;
    notify();
  }, []);

  const [heading, storeHeading] = usePersistentState<HeadingFont>(HEADING_KEY, "theme", HEADING_IDS);
  const setHeading = useCallback(
    (f: HeadingFont) => {
      storeHeading(f);
      const { dataset } = document.documentElement;
      if (f === "theme") delete dataset.heading;
      else dataset.heading = f;
    },
    [storeHeading],
  );

  const [body, storeBody] = usePersistentState<BodyFont>(BODY_KEY, "clean", BODY_IDS);
  const setBody = useCallback(
    (f: BodyFont) => {
      storeBody(f);
      const { dataset } = document.documentElement;
      if (f === "clean") delete dataset.body;
      else dataset.body = f;
    },
    [storeBody],
  );

  return (
    <ThemeContext.Provider
      value={{ mode, resolved, palette, heading, body, setMode, setPalette, setHeading, setBody }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
