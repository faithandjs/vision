import { Ground, Particles, Stars, rand, range, vars, type SceneProps } from "./parts";

function Fish({ body, fin, stripe }: { body: string; fin: string; stripe: string }) {
  return (
    <svg viewBox="0 0 100 60" className="block w-full">
      <path className="sc-tail" d="M74 30 98 8c3 14 3 30 0 44Z" fill={fin} />
      <path d="M34 10C44-2 60 0 68 8l-8 14ZM40 48c6 8 14 10 20 8l-4-12Z" fill={fin} />
      <path d="M2 30C16 6 54 2 82 30 54 58 16 54 2 30Z" fill={body} />
      <path d="M34 10c8 12 8 28 0 40 6 1 10 1 15 0 7-12 7-28 0-40-5-1-9-1-15 0Z" fill={stripe} />
      <circle cx="18" cy="25" r="5" fill="#fff" />
      <circle cx="17" cy="25" r="2.6" fill="#0f2433" />
    </svg>
  );
}

function Jelly({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 80 130" className="sc-pulse block w-full" style={{ filter: `drop-shadow(0 0 14px ${color})` }}>
      <path d="M4 44C4 18 20 4 40 4s36 14 36 40c-6 8-12 2-18 4-6 4-12 4-18 0-6 4-12 4-18 0-6-2-12 4-18-4Z" fill={color} opacity=".75" />
      <path d="M18 34c2-12 10-18 18-20" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".6" />
      <path d="M18 50q-8 22 2 40t-2 34M32 52q8 24-2 44t4 30M48 52q-8 24 2 44t-4 30M62 50q8 22-2 40t2 34" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

// Fish lanes, as % from the top: above and below the page heading.
const LANES = [11, 56, 64, 14, 72, 60];

/** Sunlit reef by day. At night the deep end: jellyfish, sparks of plankton and an anglerfish. */
export default function Ocean({ dark }: SceneProps) {
  const c = dark
    ? { sand: "#0d3a4d", rock: "#0b2c3f", weed: ["#14615c", "#1c7a68"], coral: ["#8a3f74", "#a8506a", "#5a4aa0"] }
    : { sand: "#f4dfae", rock: "#6fc0c6", weed: ["#3f9e83", "#62b98b"], coral: ["#ff8f70", "#ff7ca0", "#b58be8"] };
  const swimmers = dark
    ? [{ body: "#2d6f93", fin: "#1d4f70", stripe: "#4fa3c4" }]
    : [
        { body: "#ff8a4c", fin: "#f2683f", stripe: "#ffffff" },
        { body: "#ffd04f", fin: "#f0a92e", stripe: "#3f7fd0" },
        { body: "#5b8def", fin: "#ffd04f", stripe: "#2c57b0" },
      ];
  return (
    <>
      {dark ? (
        <Stars count={50} color="#7df3e6" />
      ) : (
        <div className="sc-rays absolute inset-0" style={vars({ "--ray": "rgb(255 255 255 / 0.6)" })} />
      )}
      <Particles count={18} motion="rise" size={[7, 24]} seconds={[10, 24]}>
        {() => (
          <span
            className="block aspect-square rounded-full border"
            style={{
              borderColor: dark ? "rgb(139 228 238 / 0.45)" : "rgb(255 255 255 / 0.95)",
              background: `radial-gradient(circle at 32% 28%, rgb(255 255 255 / ${dark ? 0.5 : 0.95}) 12%, rgb(255 255 255 / ${dark ? 0.05 : 0.22}) 30%)`,
            }}
          />
        )}
      </Particles>
      {range(dark ? 3 : 6).map((i) => (
        <div
          key={i}
          className={i % 2 ? "sc-swim sc-swim-back" : "sc-swim"}
          style={{
            top: `${LANES[i]}%`,
            width: 44 + rand(i, 3) * 46,
            animationDuration: `${24 + rand(i, 4) * 22}s`,
            animationDelay: `${-rand(i, 5) * 40}s`,
          }}
        >
          <Fish {...swimmers[i % swimmers.length]} />
        </div>
      ))}
      {dark && (
        <>
          <div className="sc-float absolute top-[24%] left-[4%] w-16 max-sm:opacity-35 sm:w-24">
            <Jelly color="#ff8fd8" />
          </div>
          <div className="sc-float absolute top-[46%] right-[5%] w-14 max-sm:opacity-35 sm:w-20" style={{ animationDelay: "-4s" }}>
            <Jelly color="#8f9bff" />
          </div>
          <div className="sc-float absolute right-[14%] bottom-[16%] hidden w-44 md:block" style={{ animationDelay: "-2s" }}>
            <svg viewBox="0 0 180 120" overflow="visible">
              <path d="M150 66l28-26c4 18 4 38 0 54Z" fill="#123a4c" />
              <path d="M16 70C22 34 60 22 96 28s56 24 60 40c-8 26-40 44-82 42-34-2-56-14-58-40Z" fill="#1b5068" />
              <path d="M18 66c24 18 48 18 70 4-6 30-58 32-70-4Z" fill="#071822" />
              <path d="m24 70 5 11 5-7 5 12 6-9 6 11 6-11 6 9 6-12 5 6 4-11" fill="#e9fbff" />
              <circle cx="66" cy="50" r="8" fill="#e9fbff" />
              <circle cx="64" cy="51" r="4" fill="#071822" />
              <path d="M78 30C70-4 34-10 22 12" stroke="#2c7590" strokeWidth="4" fill="none" strokeLinecap="round" />
              <circle cx="21" cy="17" r="8" fill="#fff6a8" style={{ filter: "drop-shadow(0 0 14px #fff27a) drop-shadow(0 0 30px #ffe94a)" }} />
            </svg>
          </div>
        </>
      )}
      <Ground>
        <path d="M0 320V214q70-50 150-14 60-30 110 20 40 24 60 100ZM1440 320V200q-90-44-160 6-60-20-100 34-30 30-40 80Z" fill={c.rock} />
        <path d="M0 290Q260 258 560 284T1060 276 1440 284V320H0Z" fill={c.sand} />
        {range(26).map((i) => {
          const x = (i < 13 ? 20 : 950) + (i % 13) * 37 + rand(i, 1) * 14;
          const h = 50 + (Math.abs(x - 720) / 720) ** 2 * 150 + rand(i, 2) * 40;
          return (
            <g key={i} transform={`translate(${x} 300)`}>
              <path
                className="sc-sway"
                style={vars({ "--sway": "7deg", "--sway-time": `${5 + rand(i, 3) * 4}s` })}
                d={`M-5 0C-18 ${-h * 0.3} 12 ${-h * 0.6} -2 ${-h}C20 ${-h * 0.6} -6 ${-h * 0.3} 7 0Z`}
                fill={c.weed[i % 2]}
              />
            </g>
          );
        })}
        {[
          [96, 1.5, 0],
          [330, 0.9, 1],
          [560, 0.6, 2],
          [880, 0.65, 0],
          [1130, 1, 2],
          [1340, 1.6, 1],
        ].map(([x, s, k]) => (
          <g key={x} transform={`translate(${x} 302) scale(${s})`} stroke={c.coral[k]} strokeWidth="11" strokeLinecap="round" fill="none">
            <path d="M0 0V-70M0-22q-26-4-26-34M0-34q24-4 24-32M-26-46q-14-2-14-18M24-58q14-4 12-20M0-60q-10-8-10-22" />
          </g>
        ))}
      </Ground>
    </>
  );
}
