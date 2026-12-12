import { Pixels, Stars, range, type SceneProps } from "./parts";
import { ALIEN, CLOUD, COIN, HEART, SHIP, SQUID, TREE } from "./sprites";

const PX = 4; // screen pixels per art pixel

function Sprite({ rows, colors, px = PX }: { rows: readonly string[]; colors: Record<string, string>; px?: number }) {
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} width={rows[0].length * px} className="block">
      <Pixels rows={rows} colors={colors} />
    </svg>
  );
}

/** Level one in daylight; a star-fighter standoff at night. */
export default function Arcade({ dark }: SceneProps) {
  const tile = dark
    ? { top: "#27e0ff", mid: "#7a3cff", body: "#2b1560", mark: "#3d2184" }
    : { top: "#7bdc7f", mid: "#3fae5a", body: "#c98a55", mark: "#a96c3b" };
  return (
    <>
      {dark ? (
        <>
          <Stars count={60} />
          {(["left-6", "right-16"] as const).map((side) => (
            <div key={side} className={`sc-march absolute top-[18%] hidden grid-cols-2 gap-5 lg:grid ${side}`}>
              {range(8).map((i) => (
                <Sprite
                  key={i}
                  rows={i % 4 < 2 ? SQUID : ALIEN}
                  colors={{ A: ["#ff4d9d", "#ff4d9d", "#3ddc84", "#3ddc84"][i % 4], K: "#0c0a1f" }}
                  px={3}
                />
              ))}
            </div>
          ))}
          <div className="sc-patrol absolute bottom-20 left-0">
            <Sprite rows={SHIP} colors={{ W: "#e8ecff", B: "#27e0ff", R: "#ff4d6d", Y: "#ffd23f", O: "#ff8f4c" }} />
            <span className="sc-laser" />
          </div>
        </>
      ) : (
        <>
          {range(6).map((i) => (
            <div key={i} className="sc-cloud absolute" style={{ top: `${11 + ((i * 17) % 46)}%`, animationDuration: `${70 + i * 14}s`, animationDelay: `${-i * 23}s` }}>
              <Sprite rows={CLOUD} colors={{ W: "#ffffff", S: "#c6e2ff" }} px={i % 2 ? 5 : 8} />
            </div>
          ))}
          <div className="absolute inset-x-0 bottom-14 flex items-end justify-between px-4 sm:px-10">
            <Sprite rows={TREE} colors={{ G: "#3fae5a", L: "#7bdc7f", B: "#8a5a34" }} px={12} />
            <span className="hidden sm:block">
              <Sprite rows={TREE} colors={{ G: "#58c06b", L: "#9be88f", B: "#8a5a34" }} px={8} />
            </span>
            <span className="hidden md:block">
              <Sprite rows={TREE} colors={{ G: "#58c06b", L: "#9be88f", B: "#8a5a34" }} px={7} />
            </span>
            <Sprite rows={TREE} colors={{ G: "#3fae5a", L: "#7bdc7f", B: "#8a5a34" }} px={14} />
          </div>
        </>
      )}
      <div className="absolute inset-x-0 bottom-24 flex justify-center gap-6">
        {range(5).map((i) => (
          <span key={i} className="sc-hop" style={{ animationDelay: `${i * 0.15}s` }}>
            {i === 2 ? (
              <Sprite rows={HEART} colors={{ K: "#2a1030", R: "#ff3d5e", W: "#fff" }} px={3} />
            ) : (
              <Sprite rows={COIN} colors={{ K: "#5c3200", Y: "#ffd23f", O: "#e8951c", W: "#fff7cf" }} px={3} />
            )}
          </span>
        ))}
      </div>
      <svg width="100%" height="56" className="absolute inset-x-0 bottom-0" shapeRendering="crispEdges">
        <defs>
          <pattern id="sc-arcade-ground" width="64" height="56" patternUnits="userSpaceOnUse">
            <rect width="64" height="56" fill={tile.body} />
            <path d="M8 32h8v4H8ZM40 40h12v4H40ZM24 48h8v4h-8ZM52 28h4v4h-4Z" fill={tile.mark} />
            <path d="M0 0h64v16h-8v4h-8v-4H32v8h-8v-4h-8v-4H0Z" fill={tile.mid} />
            <path d="M0 0h64v8H0Z" fill={tile.top} />
          </pattern>
        </defs>
        <rect width="100%" height="56" fill="url(#sc-arcade-ground)" />
      </svg>
    </>
  );
}
