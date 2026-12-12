"use client";
import type { ReactNode } from "react";
import { useTheme } from "@/context/ThemeProvider";
import { getScene, type SceneId } from "@/lib/palettes";
import { Bloom, Pixels, monsteraPath, range } from "./parts";
import { ALIEN, COIN, HEART } from "./sprites";

// Three stickers per scene, each drawn in a 48×48 box.
const STICKERS: Record<SceneId, [ReactNode, ReactNode, ReactNode]> = {
  flowers: [
    <g key="daisy" transform="translate(24 24)">
      <Bloom petals={11} r={21} width={4.6} fill="#fff" center="#f9b934" />
    </g>,
    <g key="tulip">
      <path d="M24 46V22" stroke="#5c9450" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 44C12 42 9 33 10 27c8 2 13 8 14 17ZM24 44c10-2 14-9 13-16-7 2-12 8-13 16Z" fill="#74ad5f" />
      <path d="M12 6c3 1 5 3 6 5 1-4 3-7 6-9 3 2 5 5 6 9 1-2 3-4 6-5 2 12-3 21-12 21S10 18 12 6Z" fill="#f0708c" />
      <path d="M18 11c1-4 3-7 6-9 3 2 5 5 6 9-1 8-3 13-6 16-3-3-5-8-6-16Z" fill="#ff95a8" />
    </g>,
    <g key="butterfly">
      <path d="M23 23C18 8 4 5 3 12c-1 8 8 13 20 12ZM25 23C30 8 44 5 45 12c1 8-8 13-20 12Z" fill="#a87bd8" />
      <path d="M23 25C12 24 6 30 9 37c4 7 13 1 14-12ZM25 25c11-1 17 5 14 12-4 7-13 1-14-12Z" fill="#f59ac0" />
      <circle cx="11" cy="14" r="3" fill="#fff" opacity=".7" />
      <circle cx="37" cy="14" r="3" fill="#fff" opacity=".7" />
      <path d="M24 15v21M24 16c-1-5-4-8-7-9M24 16c1-5 4-8 7-9" stroke="#46304f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>,
  ],
  desert: [
    <g key="cactus">
      <path
        d="M24 44V10M24 30H15a4 4 0 0 1-4-4v-6M24 34h9a4 4 0 0 0 4-4V18"
        stroke="#3f8462"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M24 42V11M12 25v-5M36 29V19" stroke="#7fbf94" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" fill="none" />
      <g transform="translate(24 6)">
        <Bloom petals={5} r={6} width={2.6} fill="#f25c82" center="#ffe08a" />
      </g>
    </g>,
    <g key="sun" transform="translate(24 24)">
      {range(12).map((i) => (
        <path key={i} d="M-3-15 0-23 3-15Z" fill={i % 2 ? "#e2703a" : "#f6b756"} transform={`rotate(${i * 30})`} />
      ))}
      <circle r="13.5" fill="#f9c35c" />
      <path d="M-6-1q2-3 4 0M2-1q2-3 4 0M-5 5q5 4 10 0" stroke="#8a4214" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>,
    <g key="hat">
      <path d="M2 30c6 1 8-2 11-3 7 3 15 3 22 0 3 1 5 4 11 3-3 8-12 11-22 11S5 38 2 30Z" fill="#8a4f2a" />
      <path d="M12 29c0-11 3-20 7-20 2 0 3 2 5 2s3-2 5-2c4 0 7 9 7 20-7 4-17 4-24 0Z" fill="#a9653a" />
      <path d="M12 25c7 4 17 4 24 0v5c-7 4-17 4-24 0Z" fill="#3aa39a" />
    </g>,
  ],
  jungle: [
    <g key="monstera" transform="translate(24 38) rotate(8)">
      <path d="M0 8V-6" stroke="#1d6b3c" strokeWidth="3" strokeLinecap="round" transform="translate(0 0)" />
      <path d={monsteraPath(44)} fill="#2f9a53" transform="translate(0 -8) scale(1 -1) translate(0 10)" />
      <path d="M0-4V-32M0-12l-9-6M0-12l9-6M0-20l-8-6M0-20l8-6" stroke="#a5e08a" strokeWidth="1.4" strokeLinecap="round" />
    </g>,
    <g key="banana">
      <path d="M12 6c-2 18 8 32 30 33 2 0 3-3 1-4C29 31 20 22 18 5c0-3-6-2-6 1Z" fill="#ffd93b" />
      <path d="M12 6c-2 18 8 32 30 33 1 0 2-1 2-2C26 36 15 24 14 5c-1 0-2 0-2 1Z" fill="#f2b01e" />
      <path d="M12 7c0-3 6-4 6-1l-.4-4-4.6.6Z" fill="#6b4a1f" />
    </g>,
    <g key="toucan">
      <path d="M14 46c-5-12-3-27 8-31 9-3 15 4 13 14-2 9-9 14-21 17Z" fill="#22252b" />
      <path d="M20 23c3-6 12-6 14 1 1 6-3 11-8 11s-8-6-6-12Z" fill="#fff6d8" />
      <path d="M31 13c9-3 16 2 15 13-1 3-3 3-4 1-2-4-6-5-11-4Z" fill="#f5951d" />
      <path d="M43 17c3 3 4 6 3 9-1 3-3 3-4 1-1-2-2-3-3-3Z" fill="#22252b" />
      <circle cx="27" cy="18" r="3.6" fill="#4ec3e0" />
      <circle cx="27" cy="18" r="1.8" fill="#111" />
    </g>,
  ],
  party: [
    <g key="balloon">
      <path d="M24 33c-4 5 4 8 0 14" stroke="#9a86ad" strokeWidth="1.6" fill="none" />
      <path d="M24 2c9 0 14 6 14 14 0 9-8 16-14 17-6-1-14-8-14-17C10 8 15 2 24 2Z" fill="#ff5fa2" />
      <path d="m21 36 3-4 3 4Z" fill="#d93a80" />
      <path d="M16 15c0-4 2-7 5-8" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" fill="none" />
    </g>,
    <g key="hat" transform="rotate(-10 24 24)">
      <path d="M24 7 39 43c-9 4-21 4-30 0Z" fill="#8f6bff" />
      <path d="m20.7 15 8.6 6.5 2.8 6.600L17.6 22.500ZM14.3 30.300l19.7 5.200L37 42l-25-5.500Z" fill="#ffd23f" />
      <circle cx="24" cy="7" r="5" fill="#ff5fa2" />
      {range(6).map((i) => (
        <circle key={i} cx={10 + i * 5.6} cy={43 + (i > 0 && i < 5 ? 1.6 : 0)} r="3.2" fill="#3ec9e6" />
      ))}
    </g>,
    <g key="cupcake">
      <path d="M9 27h30l-5 18H14Z" fill="#3ec9e6" />
      <path d="m16 28 2 17M24 28v17M32 28l-2 17" stroke="#fff" strokeWidth="2.2" opacity=".7" />
      <path d="M6 27c-1-6 4-9 7-9 1-6 6-9 11-9s10 3 11 9c3 0 8 3 7 9-2 4-34 4-36 0Z" fill="#ff9fcb" />
      <path d="m14 23 3-2M23 16l3 1M31 23l3-2M22 25l3-1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="7" r="4.5" fill="#f0334f" />
    </g>,
  ],
  club: [
    <g key="ball">
      <path d="M24 0v7" stroke="#8d8aa6" strokeWidth="2" />
      <circle cx="24" cy="26" r="19" fill="#b9b4e6" />
      <path d="M8 16a19 19 0 0 1 12-9c-6 10-7 24-3 37C6 39 2 27 8 16Z" fill="#ff7fe0" opacity=".75" />
      <path d="M40 16a19 19 0 0 0-12-9c6 10 7 24 3 37 11-5 15-17 9-28Z" fill="#57dcf7" opacity=".75" />
      <path
        d="M24 7v38M15 9c-5 11-5 23 0 34M33 9c5 11 5 23 0 34M7 18h34M5 26h38M7 34h34"
        stroke="#fff"
        strokeWidth="1.3"
        fill="none"
        opacity=".85"
      />
      <path d="m15 10 1.5 4.500L21 16l-4.5 1.500L15 22l-1.5-4.500L9 16l4.5-1.500Z" fill="#fff" />
    </g>,
    <g key="vinyl">
      <circle cx="24" cy="24" r="22" fill="#17131f" />
      <circle cx="24" cy="24" r="17" fill="none" stroke="#4a3f63" strokeWidth="1.2" />
      <circle cx="24" cy="24" r="12.5" fill="none" stroke="#4a3f63" strokeWidth="1.2" />
      <path d="M24 24 10 8a21 21 0 0 1 9-5ZM24 24l14 16a21 21 0 0 1-9 5Z" fill="#fff" opacity=".2" />
      <circle cx="24" cy="24" r="8" fill="#ff3fd0" />
      <circle cx="24" cy="24" r="2" fill="#fff" />
    </g>,
    <g key="shades" transform="rotate(-8 24 24)">
      <path d="M1 15h46v6c-1 9-5 14-11 14-7 0-10-6-11-12h-2c-1 6-4 12-11 12C6 35 2 30 1 21Z" fill="#1a1326" />
      <path d="M5 18h15c0 7-3 13-8 13-4 0-7-5-7-13ZM28 18h15c0 8-3 13-7 13-5 0-8-6-8-13Z" fill="#27e0ff" />
      <path d="M5 18h15l-12 10c-2-2-3-6-3-10ZM28 18h15L31 28c-2-2-3-6-3-10Z" fill="#ff3fd0" />
    </g>,
  ],
  gym: [
    <g key="dumbbell" transform="rotate(-35 24 24)">
      <rect x="12" y="21" width="24" height="6" fill="#a9aca6" />
      <rect x="8" y="9" width="8" height="30" rx="2.5" fill="#4a4e4a" stroke="#fff" strokeWidth="1.2" />
      <rect x="32" y="9" width="8" height="30" rx="2.5" fill="#4a4e4a" stroke="#fff" strokeWidth="1.2" />
      <rect x="2" y="14" width="6" height="20" rx="2" fill="#d4ff3a" stroke="#2a2c2a" />
      <rect x="40" y="14" width="6" height="20" rx="2" fill="#d4ff3a" stroke="#2a2c2a" />
    </g>,
    <g key="kettlebell">
      <path d="M14 22C10 4 38 4 34 22" stroke="#7d837c" strokeWidth="6" fill="none" />
      <path d="M24 16c12 0 18 8 18 16 0 6-3 10-6 13H12c-3-3-6-7-6-13 0-8 6-16 18-16Z" fill="#ff5630" />
      <circle cx="24" cy="31" r="9" fill="#fff" />
      <path d="m25.5 24-6 8h4l-1 6 6-8h-4Z" fill="#2a2c2a" />
    </g>,
    <g key="plate">
      <circle cx="24" cy="24" r="22" fill="#2d7ff9" stroke="#16325e" strokeWidth="2" />
      <circle cx="24" cy="24" r="14" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="30 14" />
      <circle cx="24" cy="24" r="6.5" fill="#d9dcd6" />
      <circle cx="24" cy="24" r="3" fill="#2a2c2a" />
    </g>,
  ],
  ocean: [
    <g key="fish">
      <path d="M33 24 46 13c2 7 2 15 0 22Z" fill="#f2683f" />
      <path d="M17 13c5-8 13-8 16-5l-4 9Z" fill="#f2683f" />
      <ellipse cx="20" cy="24" rx="18" ry="12.5" fill="#ff8a4c" />
      <path d="M15 12.500c4 7 4 16 0 23 3 1 6 1 9 .4 4-7 4-17 0-23.7-3-.7-6-.7-9 .300Z" fill="#fff" />
      <circle cx="9" cy="21" r="3" fill="#fff" />
      <circle cx="8.5" cy="21" r="1.6" fill="#152b3c" />
    </g>,
    <g key="shell">
      <path d="M24 44C14 40 2 30 4 18 6 9 14 8 17 10c2-6 12-6 14 0 3-2 11-1 13 8 2 12-10 22-20 26Z" fill="#ffb3a0" />
      <path d="M24 42 9 15M24 42 17 11M24 42V7M24 42l7-31M24 42l15-27" stroke="#f0806a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17 41h14l-2 5H19Z" fill="#f0806a" />
    </g>,
    <g key="starfish" transform="translate(24 26)">
      {range(5).map((i) => (
        <path key={i} d="M-8-5C-5-10-4-24 0-24S5-10 8-5L0 4Z" fill="#ffc145" transform={`rotate(${i * 72})`} />
      ))}
      {range(5).map((i) => (
        <path key={i} d="M0-4v-12" stroke="#fff3d1" strokeWidth="2.6" strokeDasharray=".1 4.6" strokeLinecap="round" transform={`rotate(${i * 72})`} />
      ))}
    </g>,
  ],
  arcade: [
    <g key="heart" transform="translate(2 4) scale(4)">
      <Pixels rows={HEART} colors={{ K: "#2a1030", R: "#ff3d5e", W: "#fff" }} />
    </g>,
    <g key="coin" transform="translate(4 4) scale(4)">
      <Pixels rows={COIN} colors={{ K: "#5c3200", Y: "#ffd23f", O: "#e8951c", W: "#fff7cf" }} />
    </g>,
    <g key="alien" transform="translate(2 8) scale(4)">
      <Pixels rows={ALIEN} colors={{ A: "#3ddc84", K: "#0c2a1a" }} />
    </g>,
  ],
};

export function Sticker({ scene, n, className }: { scene: SceneId; n: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className} overflow="visible">
      {STICKERS[scene][n % 3]}
    </svg>
  );
}

/** A sticker from the active scene, or `fallback` when a plain color theme is on. */
export function SceneSticker({
  index,
  className,
  fallback = null,
}: {
  index: number;
  className?: string;
  fallback?: ReactNode;
}) {
  const scene = getScene(useTheme().palette);
  return scene ? <Sticker scene={scene.id} n={index} className={`pointer-events-none ${className}`} /> : fallback;
}
