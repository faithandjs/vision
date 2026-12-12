import { Particles, rand, range, vars, type SceneProps } from "./parts";

const NEON = ["#ff3fd0", "#27e0ff", "#9b5cff", "#f5ff5c"];

function DiscoBall({ dark }: SceneProps) {
  const rows = 11;
  return (
    <svg viewBox="0 0 200 320" className="sc-ball absolute top-0 right-[6%] w-28 sm:w-44">
      <path d="M100 0v122" stroke={dark ? "#77708f" : "#a79fc4"} strokeWidth="3" />
      <rect x="90" y="114" width="20" height="12" rx="3" fill={dark ? "#8d86a8" : "#b3abd0"} />
      {/* Mirror tiles, narrowing toward the rim */}
      {range(rows).flatMap((row) => {
        const lat = ((row + 0.5) / rows - 0.5) * Math.PI;
        const y = 215 + Math.sin(lat) * 90;
        const ring = Math.cos(lat) * 90;
        return range(12).map((col) => {
          const a = (col / 12 - 0.5) * Math.PI;
          const b = ((col + 1) / 12 - 0.5) * Math.PI;
          const x1 = 100 + Math.sin(a) * ring;
          const x2 = 100 + Math.sin(b) * ring;
          const n = rand(row * 12 + col, 3);
          const fill = n > 0.86 ? "#ffffff" : n > 0.72 ? "#ff8be4" : n > 0.56 ? "#7fe9ff" : n > 0.4 ? "#b79bff" : dark ? "#4b4370" : "#d5cdf2";
          return (
            <rect
              key={`${row}-${col}`}
              x={Math.round(x1 * 10) / 10}
              y={Math.round((y - 11 * Math.cos(lat) - 1) * 10) / 10}
              width={Math.max(0.5, Math.round((x2 - x1 - 1.2) * 10) / 10)}
              height={Math.round((22 * Math.cos(lat) + 1) * 10) / 10}
              fill={fill}
              className={n > 0.56 ? "sc-tile" : undefined}
              style={n > 0.56 ? { animationDelay: `${-n * 9}s` } : undefined}
            />
          );
        });
      })}
    </svg>
  );
}

/** Lasers, a mirror ball and a crowd after dark; an iridescent day-disco in light mode. */
export default function Club({ dark }: SceneProps) {
  const crowd = dark ? "#0a0612" : "#bba9e6";
  return (
    <>
      {range(dark ? 6 : 4).map((i) => (
        <span
          key={i}
          className="sc-beam"
          style={{
            left: `${8 + i * (dark ? 17 : 27)}%`,
            opacity: dark ? 0.34 : 0.3,
            background: `linear-gradient(${NEON[i % 3]}, transparent 85%)`,
            animationDuration: `${9 + i * 1.7}s`,
            animationDelay: `${-i * 2.4}s`,
          }}
        />
      ))}
      <Particles count={26} motion="wander" size={[8, 22]} seconds={[6, 13]}>
        {(i) => (
          <span
            className="block aspect-[4/3] rounded-[40%] blur-[1px]"
            style={{ background: dark ? NEON[i % 4] : ["#ffffff", "#ffc4ee", "#bdeefb"][i % 3], opacity: dark ? 0.35 : 0.75 }}
          />
        )}
      </Particles>
      <DiscoBall dark={dark} />
      <div className="absolute inset-x-0 bottom-0 flex h-[26vh] items-end gap-1 px-1 sm:gap-1.5">
        {range(48).map((i) => (
          <span
            key={i}
            className={"sc-eq h-full flex-1 rounded-t-sm " + (i % 2 ? "hidden sm:block" : "")}
            style={{
              background: `linear-gradient(${NEON[0]}, ${NEON[2]} 50%, ${NEON[1]})`,
              opacity: dark ? 0.55 : 0.3,
              animationDuration: `${0.9 + rand(i, 2) * 1.3}s`,
              animationDelay: `${-rand(i, 4) * 2}s`,
              ...vars({ "--lo": 0.12 + rand(i, 1) * 0.15, "--hi": 0.45 + rand(i, 3) * 0.55 }),
            }}
          />
        ))}
      </div>
      <svg viewBox="0 0 1440 170" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[16vh] w-full" fill={crowd} stroke={crowd}>
        {range(25).map((i) => {
          const x = i * 60 + rand(i, 1) * 18;
          const y = 92 + rand(i, 2) * 34;
          const arms = i % 3;
          return (
            <g key={i} className="sc-bop" style={{ animationDelay: `${-rand(i, 3)}s` }}>
              <circle cx={x} cy={y} r="19" stroke="none" />
              <path d={`M${x - 36} 190c0-60 12-68 36-68s36 8 36 68Z`} stroke="none" />
              {arms === 0 && <path d={`M${x + 26} ${y + 44}L${x + 37} ${y - 8} ${x + 28} ${y - 54}`} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              {arms === 1 && <path d={`M${x - 26} ${y + 44}L${x - 37} ${y - 4} ${x - 24} ${y - 46}`} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          );
        })}
      </svg>
    </>
  );
}
