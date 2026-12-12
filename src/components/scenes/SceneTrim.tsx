"use client";
import { useId, type ReactNode } from "react";
import { useTheme } from "@/context/ThemeProvider";
import { getScene, type SceneId } from "@/lib/palettes";
import { Bloom } from "./parts";

// A repeating strip that hangs off the bottom of the site header: [tile width, height, artwork].
type Trim = [width: number, height: number, art: (dark: boolean) => ReactNode];

const flag = (x: number, y: number, fill: string) => <path d={`M${x} ${y}h22l-11 22Z`} fill={fill} />;
const leaf = (x: number, y: number, rot: number, fill: string) => (
  <path key={`${x} ${y} ${rot}`} d="M0 0C7 3 8 11 0 17-8 11-7 3 0 0Z" fill={fill} transform={`translate(${x} ${y}) rotate(${rot})`} />
);

const TRIMS: Record<SceneId, Trim> = {
  flowers: [
    180,
    34,
    (dark) => {
      const green = dark ? "#4f8f6b" : "#7cab62";
      return (
        <>
          <path d="M0 2Q45 30 90 2T180 2" fill="none" stroke={green} strokeWidth="2" />
          <path d="M0 2Q45 30 90 2Q135 30 180 2" fill="none" stroke={green} strokeWidth="2" />
          {[18, 62, 108, 152].map((x, i) => leaf(x, 11, i % 2 ? 40 : -40, green))}
          <g transform="translate(45 17)">
            <Bloom petals={6} r={11} width={4.6} fill={dark ? "#c79bf2" : "#f0708c"} />
          </g>
          <g transform="translate(135 17)">
            <Bloom petals={9} r={11} width={2.8} fill={dark ? "#f5f0ff" : "#fff"} />
          </g>
          <g transform="translate(90 5)">
            <Bloom petals={5} r={8} width={3.8} fill={dark ? "#7fb2ff" : "#a98be0"} />
          </g>
        </>
      );
    },
  ],
  desert: [
    48,
    14,
    (dark) => (
      <>
        <rect width="48" height="14" fill={dark ? "#7a2f4a" : "#c2502e"} />
        <path d="M0 14 12 2l12 12L36 2l12 12Z" fill={dark ? "#f0a75e" : "#f6c467"} />
        <path d="M6 14l6-6 6 6ZM30 14l6-6 6 6Z" fill={dark ? "#2e8c8a" : "#2f9c93"} />
        <path d="M0 1h48" stroke={dark ? "#2e8c8a" : "#2f9c93"} strokeWidth="2" />
      </>
    ),
  ],
  jungle: [
    260,
    66,
    (dark) => {
      const [a, b] = dark ? ["#1f6b41", "#2f8f55"] : ["#3f8f4a", "#69b457"];
      return (
        <>
          <path d="M0 0Q32 22 65 4T130 4 195 4 260 0" fill="none" stroke={a} strokeWidth="3" />
          <path d="M40 10v44M118 2v28M196 4v52" stroke={a} strokeWidth="2" />
          {[14, 24, 34, 44].flatMap((y) => [leaf(40, y, 55, b), leaf(40, y, -55, a)])}
          {[10, 20].flatMap((y) => [leaf(118, y, 55, a), leaf(118, y, -55, b)])}
          {[10, 20, 30, 40].flatMap((y) => [leaf(196, y, 55, b), leaf(196, y, -55, a)])}
          {[70, 92, 150, 168, 228, 244].map((x, i) => leaf(x, 4, i % 2 ? 25 : -25, i % 3 ? b : a))}
          <g transform="translate(118 36)">
            <Bloom petals={5} r={9} width={4} fill={dark ? "#ff7a8a" : "#f25c54"} center="#ffe066" />
          </g>
        </>
      );
    },
  ],
  party: [
    200,
    38,
    () => (
      <>
        <path d="M0 1Q100 24 200 1" fill="none" stroke="#b9a3cf" strokeWidth="2" />
        {flag(8, 4, "#ff5fa2")}
        {flag(40, 9, "#ffd23f")}
        {flag(72, 12, "#3ec9e6")}
        {flag(106, 12, "#8f6bff")}
        {flag(138, 9, "#4fd68a")}
        {flag(170, 4, "#ff8f4c")}
      </>
    ),
  ],
  club: [
    72,
    12,
    (dark) => (
      <>
        <rect width="72" height="3" fill={dark ? "#ff3fd0" : "#c9b8f5"} />
        {["#ff3fd0", "#9b5cff", "#27e0ff"].map((c, i) => (
          <circle key={c} cx={12 + i * 24} cy="6" r="3.6" fill={c} className="sc-bulb" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      </>
    ),
  ],
  gym: [
    28,
    10,
    (dark) => (
      <>
        <rect width="28" height="10" fill={dark ? "#d4ff3a" : "#ffc400"} />
        <path d="M0 10 10 0h14L14 10Z" fill="#161716" />
      </>
    ),
  ],
  ocean: [
    120,
    20,
    (dark) => (
      <>
        <path d="M0 0h120v8c-20 14-40 14-60 0S20-6 0 8Z" fill={dark ? "#0f5673" : "#7fd3da"} opacity=".7" />
        <path d="M0 0h120v4c-15 10-30 10-45 2S30 16 0 4Z" fill={dark ? "#17799a" : "#45b5c4"} opacity=".7" />
      </>
    ),
  ],
  arcade: [
    32,
    12,
    (dark) => (
      <g shapeRendering="crispEdges">
        <rect width="32" height="4" fill={dark ? "#7a3cff" : "#3fae5a"} />
        <path d="M0 4h8v4H4v4H0ZM16 4h12v4h-4v4h-4V8h-4Z" fill={dark ? "#7a3cff" : "#3fae5a"} />
        <path d="M0 0h32v2H0Z" fill={dark ? "#27e0ff" : "#7bdc7f"} />
      </g>
    ),
  ],
};

export default function SceneTrim() {
  const id = useId();
  const { palette, resolved } = useTheme();
  const scene = getScene(palette);
  if (!scene) return null;
  const [width, height, art] = TRIMS[scene.id];
  return (
    <svg
      aria-hidden
      height={height}
      className="pointer-events-none absolute top-full left-0 w-full origin-top-left max-sm:w-[166.6%] max-sm:scale-60"
    >
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          {art(resolved === "dark")}
        </pattern>
      </defs>
      <rect width="100%" height={height} fill={`url(#${id})`} />
    </svg>
  );
}
