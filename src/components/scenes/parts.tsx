import type { CSSProperties, ReactNode } from "react";

/** Every scene draws a light and a dark version of itself. */
export interface SceneProps {
  dark: boolean;
}

/** Repeatable pseudo-random number in [0, 1), so artwork doesn't jump between renders. */
export function rand(i: number, salt = 0) {
  const x = Math.sin(i * 127.1 + salt * 311.7 + 17.3) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
}
export const pick = <T,>(list: readonly T[], i: number, salt = 0) => list[Math.floor(rand(i, salt) * list.length)];
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const r1 = (n: number) => Math.round(n * 10) / 10;

/** CSS custom properties, typed. */
export const vars = (v: Record<`--${string}`, string | number>) => v as CSSProperties;

/** Things that fall, rise or wander across the whole screen forever. */
export function Particles({
  count,
  motion,
  size,
  seconds,
  edges = false,
  children,
}: {
  count: number;
  motion: "fall" | "rise" | "wander" | "twinkle";
  size: [number, number];
  seconds: [number, number];
  /** Keep to the left and right margins, clear of headings. */
  edges?: boolean;
  children: (i: number) => ReactNode;
}) {
  const between = ([a, b]: [number, number], t: number) => r1(a + (b - a) * t);
  const travels = motion === "fall" || motion === "rise";
  return range(count).map((i) => {
    const dur = between(seconds, rand(i, 2));
    const x = edges ? (i % 2 ? 84 : 1) + rand(i, 1) * 11 : ((i + rand(i, 1)) / count) * 100;
    const drift = (rand(i, 6) - 0.5) * (edges ? 5 : 22);
    return (
      <span
        key={i}
        className={`sc-particle sc-${motion}` + (edges ? " max-sm:opacity-35" : "")}
        style={{
          left: `${r1(x)}%`,
          top: travels ? 0 : `${r1(rand(i, 5) * 88 + 4)}%`,
          width: between(size, rand(i, 3)),
          animationDuration: `${dur}s`,
          animationDelay: `${r1(-rand(i, 4) * dur)}s`,
          ...vars({ "--dx": `${r1(drift)}vw`, "--rot": `${Math.round((rand(i, 7) - 0.5) * 900)}deg` }),
        }}
      >
        {children(i)}
      </span>
    );
  });
}

/** Full-width artwork standing on the bottom edge. Drawn 1440×320; phones see the middle. */
export function Ground({ children, height = "34vh" }: { children: ReactNode; height?: string }) {
  return (
    <svg
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 w-full"
      style={{ height }}
    >
      {children}
    </svg>
  );
}

export function Stars({ count = 70, color = "#fff" }: { count?: number; color?: string }) {
  return (
    <Particles count={count} motion="twinkle" size={[1.5, 3.5]} seconds={[2, 7]}>
      {() => <span className="block aspect-square rounded-full" style={{ background: color }} />}
    </Particles>
  );
}

export function Fireflies({ count = 18, color }: { count?: number; color: string }) {
  return (
    <Particles count={count} motion="wander" size={[3, 6]} seconds={[7, 15]}>
      {() => (
        <span
          className="block aspect-square rounded-full"
          style={{ background: color, boxShadow: `0 0 10px 3px ${color}` }}
        />
      )}
    </Particles>
  );
}

/** Flower head centered on 0,0. */
export function Bloom({
  petals = 8,
  r = 12,
  width = 5,
  fill,
  center = "#f9c74f",
}: {
  petals?: number;
  r?: number;
  width?: number;
  fill: string;
  center?: string;
}) {
  return (
    <>
      {range(petals).map((i) => (
        <ellipse key={i} cy={-r * 0.62} rx={width} ry={r * 0.62} fill={fill} transform={`rotate(${r1((i * 360) / petals)})`} />
      ))}
      <circle r={r * 0.34} fill={center} />
    </>
  );
}

/** A split, heart-shaped monstera leaf: stem at 0,0, pointing up, `size` tall. */
export function monsteraPath(size: number) {
  const pts = range(181).map((i) => {
    const a = (i / 180) * Math.PI * 2; // 0 = at the stem
    const fromStem = Math.min(a, Math.PI * 2 - a);
    const notch = Math.max(0, Math.cos(fromStem * 7 + 0.6)) ** 10 * (fromStem > 0.5 && fromStem < 2.75 ? 0.5 : 0);
    const stemDip = 0.62 * Math.exp(-((fromStem / 0.32) ** 2));
    const tip = 0.22 * Math.exp(-(((fromStem - Math.PI) / 0.3) ** 2));
    const r = size * 0.46 * (1 - notch - stemDip + tip);
    return `${r1(Math.sin(a) * r * 0.95)} ${r1(Math.cos(a) * r - size * 0.18)}`;
  });
  return `M${pts.join("L")}Z`;
}

/** An arching palm frond growing up and to the right from 0,0. */
export function frondPath(length: number, droop = 0.5) {
  const leaflets: string[] = [];
  const at = (t: number) => [length * t, -length * 0.55 * Math.sin(t * Math.PI * 0.5) + length * droop * t * t] as const;
  for (let i = 2; i <= 22; i++) {
    const t = i / 22;
    const [x, y] = at(t);
    const [px, py] = at(t - 0.03);
    const dir = Math.atan2(y - py, x - px);
    const len = length * 0.34 * Math.sin(Math.PI * (0.16 + t * 0.78));
    for (const side of [-1, 1]) {
      const a = dir + side * (1.05 - t * 0.45);
      const ex = x + Math.cos(a) * len;
      const ey = y + Math.sin(a) * len + len * 0.22;
      const w = len * 0.1;
      const mx = (x + ex) / 2;
      const my = (y + ey) / 2 - len * 0.06;
      leaflets.push(
        `M${r1(x)} ${r1(y)}Q${r1(mx + Math.sin(a) * w)} ${r1(my - Math.cos(a) * w)} ${r1(ex)} ${r1(ey)}Q${r1(mx - Math.sin(a) * w)} ${r1(my + Math.cos(a) * w)} ${r1(x)} ${r1(y)}Z`,
      );
    }
  }
  const rib = range(13).map((i) => at(i / 12).map(r1).join(" "));
  return { leaflets: leaflets.join(""), rib: `M${rib.join("L")}` };
}

/** Pixel art from rows of characters; each character is looked up in `colors`, anything else is clear. */
export function Pixels({ rows, colors }: { rows: readonly string[]; colors: Record<string, string> }) {
  return (
    <g shapeRendering="crispEdges">
      {rows.flatMap((row, y) => {
        const out: ReactNode[] = [];
        for (let x = 0; x < row.length; ) {
          let end = x + 1;
          while (end < row.length && row[end] === row[x]) end++;
          const fill = colors[row[x]];
          if (fill) out.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1.02} fill={fill} />);
          x = end;
        }
        return out;
      })}
    </g>
  );
}
