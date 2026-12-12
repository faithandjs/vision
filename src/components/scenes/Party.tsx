import { Particles, pick, range, type SceneProps } from "./parts";

const COLORS = ["#ff5fa2", "#ffd23f", "#3ec9e6", "#8f6bff", "#4fd68a", "#ff8f4c"];

function Balloon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 60 130" className="block w-full">
      <path d="M30 76c-10 18 10 30 0 52" stroke="#a793bb" strokeWidth="1.5" fill="none" />
      <path d="M30 2c17 0 27 13 27 30 0 19-15 36-27 40C18 68 3 51 3 32 3 15 13 2 30 2Z" fill={color} />
      <path d="m24 79 6-8 6 8Z" fill={color} />
      <path d="M14 30c0-9 4-15 11-18" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".6" />
    </svg>
  );
}

function Gift({ x, w, h, box, ribbon }: { x: number; w: number; h: number; box: string; ribbon: string }) {
  const mid = w / 2;
  return (
    <g transform={`translate(${x} ${260 - h})`}>
      <rect y="14" x="5" width={w - 10} height={h - 14} fill={box} />
      <rect width={w} height="22" rx="4" fill={box} />
      <rect y="22" x="5" width={w - 10} height="5" fill="#000" opacity=".12" />
      <rect x={mid - 8} width="16" height={h} fill={ribbon} />
      <path d={`M${mid} 0c-10-34-44-30-34-10 5 9 20 11 34 10Zc10-34 44-30 34-10-5 9-20 11-34 10Z`} fill={ribbon} />
    </g>
  );
}

/** Balloons float up through falling confetti; lights go neon at night. */
export default function Party({ dark }: SceneProps) {
  return (
    <>
      {dark && (
        <div className="absolute inset-0 bg-[radial-gradient(40rem_30rem_at_8%_90%,rgb(255_95_162/0.28),transparent_70%),radial-gradient(40rem_30rem_at_94%_80%,rgb(62_201_230/0.22),transparent_70%),radial-gradient(30rem_24rem_at_85%_5%,rgb(143_107_255/0.35),transparent_70%)]" />
      )}
      <Particles count={40} motion="fall" size={[6, 12]} seconds={[9, 20]}>
        {(i) => (
          <span
            className={"block " + ["aspect-[1/2]", "aspect-square rounded-full", "aspect-[1/3] rounded-full", "aspect-square"][i % 4]}
            style={{ background: pick(COLORS, i, 9), boxShadow: dark ? `0 0 8px ${pick(COLORS, i, 9)}` : undefined }}
          />
        )}
      </Particles>
      <Particles count={7} motion="rise" size={[44, 84]} seconds={[20, 38]} edges>
        {(i) => <Balloon color={COLORS[i % COLORS.length]} />}
      </Particles>
      {(["left-[-1rem] sm:left-4", "right-[-1rem] -scale-x-100 sm:right-4"] as const).map((side, s) => (
        <svg key={side} viewBox="0 0 300 260" className={`absolute bottom-0 w-44 sm:w-72 ${side}`}>
          <Gift x={118} w={92} h={128} box={s ? "#4fd68a" : "#3ec9e6"} ribbon="#fff" />
          <Gift x={10} w={124} h={92} box={s ? "#ff8f4c" : "#ff5fa2"} ribbon="#ffd23f" />
          <Gift x={190} w={86} h={66} box="#8f6bff" ribbon={s ? "#ff5fa2" : "#ffd23f"} />
        </svg>
      ))}
      {/* Curled streamers on the floor */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-12 w-full">
        {range(6).map((i) => (
          <path
            key={i}
            d={`M${330 + i * 135} 52q14-34 28 0t28 0 28 0 28 0`}
            stroke={COLORS[i]}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity=".8"
          />
        ))}
      </svg>
    </>
  );
}
