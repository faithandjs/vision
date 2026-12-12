import { Bloom, Fireflies, Particles, frondPath, monsteraPath, vars, type SceneProps } from "./parts";

const MONSTERA = monsteraPath(200);
const FROND = frondPath(260);

function Monstera({ x, y, rot, scale = 1, fill, vein }: { x: number; y: number; rot: number; scale?: number; fill: string; vein: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <g className="sc-sway" style={vars({ "--sway": "2.5deg", "--sway-time": `${6 + scale * 2}s` })}>
        <path d="M0 60Q6 10 0-34" stroke={vein} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d={MONSTERA} fill={fill} transform="scale(1 -1) translate(0 130)" />
        <path
          d="M0-30V-186M0-60l-46-26M0-60l46-26M0-92l-54-18M0-92l54-18M0-122l-44-22M0-122l44-22"
          stroke={vein}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </g>
  );
}

function Frond({ x, y, rot, flip, fill, rib }: { x: number; y: number; rot: number; flip?: boolean; fill: string; rib: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1) rotate(${rot})`}>
      <path d={FROND.leaflets} fill={fill} />
      <path d={FROND.rib} stroke={rib} strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Eyes({ className, delay }: { className: string; delay: string }) {
  return (
    <svg viewBox="0 0 40 16" className={`absolute w-9 ${className}`}>
      <g className="sc-blink" style={{ animationDelay: delay }} fill="#ffd84a">
        <ellipse cx="9" cy="8" rx="8" ry="6.5" />
        <ellipse cx="31" cy="8" rx="8" ry="6.5" />
        <ellipse cx="10" cy="8" rx="2" ry="6" fill="#10130c" />
        <ellipse cx="30" cy="8" rx="2" ry="6" fill="#10130c" />
      </g>
    </svg>
  );
}

/** Dense leaves crowd the corners. A toucan visits by day; at night something is watching. */
export default function Jungle({ dark }: SceneProps) {
  const g = dark
    ? { a: "#0f3a25", b: "#16502f", c: "#1f6b3f", vein: "#0a2617", light: "#2f8f55" }
    : { a: "#8cc47a", b: "#5fa95b", c: "#3c8f4b", vein: "#d3edb4", light: "#b9de98" };
  const corner = (
    <>
      <Frond x={-10} y={400} rot={-52} fill={g.a} rib={g.vein} />
      <Frond x={-20} y={420} rot={-14} fill={g.a} rib={g.vein} />
      <Monstera x={40} y={400} rot={6} scale={1.15} fill={g.b} vein={g.vein} />
      <Monstera x={190} y={430} rot={34} scale={0.85} fill={g.c} vein={g.vein} />
      <Monstera x={-6} y={452} rot={-4} scale={0.95} fill={g.c} vein={g.vein} />
      <g transform="translate(112 384)">
        <Bloom petals={5} r={34} width={13} fill={dark ? "#d94b63" : "#f25c54"} center="#ffe066" />
      </g>
      <g transform="translate(262 412)">
        <Bloom petals={5} r={24} width={9} fill={dark ? "#c77a1f" : "#f5a524"} center="#fff3b0" />
      </g>
    </>
  );
  return (
    <>
      {dark ? (
        <Fireflies color="#d7ff7a" count={24} />
      ) : (
        <>
          <div className="sc-rays absolute inset-0" style={vars({ "--ray": "rgb(255 250 200 / 0.55)" })} />
          <Particles count={9} motion="fall" size={[14, 24]} seconds={[18, 34]}>
            {(i) => (
              <span className="block aspect-[1/2]" style={{ background: i % 2 ? "#7fbf63" : "#b4d66a", borderRadius: "100% 0 100% 0" }} />
            )}
          </Particles>
        </>
      )}
      <svg viewBox="0 0 420 430" overflow="visible" className="absolute bottom-0 left-0 w-[56vw] max-w-md">
        {corner}
      </svg>
      <svg viewBox="0 0 420 430" overflow="visible" className="absolute right-0 bottom-0 w-[56vw] max-w-md -scale-x-100">
        {corner}
      </svg>
      {/* Overhanging canopy */}
      <svg viewBox="0 0 300 300" overflow="visible" className="absolute top-10 left-0 hidden w-72 sm:block">
        <Frond x={-40} y={60} rot={38} fill={g.b} rib={g.vein} />
        <Monstera x={-10} y={-10} rot={138} scale={0.8} fill={g.c} vein={g.vein} />
      </svg>
      <svg viewBox="0 0 300 300" overflow="visible" className="absolute top-10 right-0 hidden w-72 -scale-x-100 sm:block">
        <Frond x={-40} y={40} rot={48} fill={g.b} rib={g.vein} />
        <Monstera x={-20} y={-20} rot={128} scale={0.9} fill={g.a} vein={g.light} />
      </svg>
      {dark ? (
        <>
          <Eyes className="bottom-[16%] left-[7%]" delay="0s" />
          <Eyes className="right-[6%] bottom-[24%]" delay="-2.3s" />
          <Eyes className="top-[30%] right-[3%] hidden scale-75 sm:block" delay="-4.1s" />
        </>
      ) : (
        <svg viewBox="0 0 220 170" className="absolute right-0 bottom-[42%] hidden w-44 lg:block xl:w-52">
          <path d="M220 138Q130 120 40 136" stroke="#8a5a34" strokeWidth="11" fill="none" strokeLinecap="round" />
          <g className="sc-sway" style={vars({ "--sway": "3deg", "--sway-time": "3.5s" })}>
            <path d="M138 120l14 46 14-6-8-44Z" fill="#17191e" />
            <path d="M112 128C92 80 104 30 138 28c30-2 40 26 34 54-5 24-20 44-38 48Z" fill="#22252b" />
            <path d="M110 92c-8-30 4-50 24-50 14 0 16 20 8 36-6 14-20 20-32 14Z" fill="#fff6d8" />
            <path d="M114 42C86 24 46 36 36 78c-1 5 3 6 6 3 16-18 40-18 70-10Z" fill="#f5951d" />
            <path d="M36 78c-1 5 3 6 6 3l9-8 3-24c-9 7-15 16-18 29Z" fill="#22252b" />
            <path d="M112 60C88 50 66 52 48 66" stroke="#ffd23f" strokeWidth="5" fill="none" />
            <circle cx="126" cy="50" r="10" fill="#4ec3e0" />
            <circle cx="126" cy="50" r="5" fill="#111" />
            <circle cx="124" cy="48" r="1.8" fill="#fff" />
          </g>
          <path d="M120 126v12M134 126v12" stroke="#f5951d" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}
    </>
  );
}
