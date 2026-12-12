import { Ground, Particles, range, type SceneProps } from "./parts";

function Plate({ x, h, w, fill }: { x: number; h: number; w: number; fill: string }) {
  return (
    <g>
      <rect x={x} y={-h / 2} width={w} height={h} rx="5" fill={fill} />
      <rect x={x + w * 0.28} y={-h / 2 + 6} width={w * 0.2} height={h - 12} rx="2" fill="#fff" opacity=".22" />
    </g>
  );
}

function Kettlebell({ x, scale, fill, ink }: { x: number; scale: number; fill: string; ink: string }) {
  return (
    <g transform={`translate(${x} 286) scale(${scale})`}>
      <path d="M-20-66C-34-112 34-112 20-66" stroke={ink} strokeWidth="13" fill="none" />
      <path d="M0-82c30 0 44 20 44 42 0 18-8 30-18 40h-52c-10-10-18-22-18-40 0-22 14-42 44-42Z" fill={fill} />
      <circle cy="-40" r="20" fill="#fff" opacity=".9" />
      <path d="m4-56-14 18h9l-3 14 14-18H1Z" fill={ink} />
    </g>
  );
}

/** A barbell doing slow reps between racks of kettlebells and dumbbells, with chalk in the air. */
export default function Gym({ dark }: SceneProps) {
  const c = dark
    ? { hole: "#30332e", floor: "#1b1c1a", line: "#d4ff3a", steel: "#8b8f88", ink: "#050605", iron: "#3a3d39", a: "#d4ff3a", b: "#ff5630", d: "#2d7ff9" }
    : { hole: "#d3d4cc", floor: "#a9aba3", line: "#ffc400", steel: "#8e918a", ink: "#222422", iron: "#3b3e3b", a: "#ffc400", b: "#ff5630", d: "#2d7ff9" };
  return (
    <>
      {/* Pegboard wall */}
      <div
        className="absolute inset-0 [mask-image:linear-gradient(90deg,#000,transparent_26%,transparent_74%,#000)]"
        style={{ backgroundImage: `radial-gradient(${c.hole} 3px, transparent 3.5px)`, backgroundSize: "28px 28px" }}
      />
      <Particles count={22} motion="rise" size={[3, 8]} seconds={[16, 32]}>
        {() => <span className="block aspect-square rounded-full blur-[1px]" style={{ background: dark ? "#ffffff" : "#ffffff", opacity: dark ? 0.25 : 0.9 }} />}
      </Particles>
      <Ground height="36vh">
        <rect y="268" width="1440" height="52" fill={c.floor} />
        <rect y="268" width="1440" height="5" fill={c.line} />
        {/* Squat rack and barbell */}
        <path d="M470 270V70M970 270V70" stroke={c.iron} strokeWidth="16" />
        <path d="M440 270h60M940 270h60" stroke={c.iron} strokeWidth="12" strokeLinecap="round" />
        <path d="M470 84v160M970 84v160" stroke={c.hole} strokeWidth="5" strokeDasharray="1 15" strokeLinecap="round" />
        <g transform="translate(720 168)">
          <g className="sc-rep">
            <rect x="-390" y="-5" width="780" height="10" rx="5" fill={c.steel} />
            {[-1, 1].map((s) => (
              <g key={s} transform={`scale(${s} 1)`}>
                <rect x="272" y="-12" width="10" height="24" rx="2" fill={c.steel} />
                <Plate x={284} h={150} w={24} fill={c.b} />
                <Plate x={310} h={130} w={20} fill={c.d} />
                <Plate x={332} h={96} w={16} fill={c.a} />
                <rect x="350" y="-11" width="14" height="22" rx="3" fill={c.iron} />
              </g>
            ))}
          </g>
        </g>
        <Kettlebell x={86} scale={1.35} fill={c.b} ink={c.ink} />
        <Kettlebell x={208} scale={1.05} fill={c.d} ink={c.ink} />
        <Kettlebell x={306} scale={0.8} fill={c.a} ink={c.ink} />
        {/* Dumbbell rack */}
        <path d="M1100 278V130M1410 278V130" stroke={c.iron} strokeWidth="12" strokeLinecap="round" />
        {range(2).map((row) => (
          <g key={row} transform={`translate(1100 ${188 + row * 66})`}>
            <rect width="310" height="9" fill={c.iron} />
            {range(4).map((i) => (
              <g key={i} transform={`translate(${40 + i * 77} -19)`}>
                <rect x="-16" y="-5" width="32" height="10" fill={c.steel} />
                <rect x="-28" y="-19" width="14" height="38" rx="4" fill={[c.a, c.b, c.d][(i + row) % 3]} />
                <rect x="14" y="-19" width="14" height="38" rx="4" fill={[c.a, c.b, c.d][(i + row) % 3]} />
              </g>
            ))}
          </g>
        ))}
      </Ground>
    </>
  );
}
