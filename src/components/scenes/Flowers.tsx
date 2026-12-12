import { Bloom, Fireflies, Ground, Particles, pick, rand, range, vars, type SceneProps } from "./parts";

const DAY = ["#f0708c", "#ff9b71", "#f9c74f", "#b48be0", "#ffffff", "#ef5675", "#8fa8f0"];
const NIGHT = ["#b98cf0", "#7f9df5", "#e58fc9", "#d8d2ff", "#6fc3d9"];

/** A meadow that grows taller toward the edges. Petals drift by day, fireflies by night. */
export default function Flowers({ dark }: SceneProps) {
  const colors = dark ? NIGHT : DAY;
  const [far, near, stem] = dark ? ["#1f3346", "#1a2b38", "#3b6a5d"] : ["#d3e7b6", "#bddb9b", "#78a95c"];
  return (
    <>
      {dark && (
        <>
          <div className="absolute top-[14%] right-[8%] size-24 rounded-full bg-[#f3ecff] shadow-[0_0_80px_24px_rgb(190_170_255/0.35)] sm:size-32" />
          <Fireflies color="#ffe9a3" />
        </>
      )}
      {!dark && (
        <Particles count={16} motion="fall" size={[10, 18]} seconds={[14, 28]}>
          {(i) => (
            <span
              className="block aspect-[3/4] opacity-80"
              style={{ background: pick(["#ffb3c4", "#ff9fb5", "#ffd0c2", "#d9c2f5"], i, 9), borderRadius: "80% 10% 80% 30%" }}
            />
          )}
        </Particles>
      )}
      <Ground height="38vh">
        <path d="M0 250Q260 170 620 240T1440 205V320H0Z" fill={far} />
        {range(46).map((i) => {
          const x = 10 + i * 31.5 + rand(i, 1) * 16;
          const edge = Math.abs(x - 720) / 720;
          const h = 46 + edge ** 2 * 170 + rand(i, 2) * 46;
          const size = 13 + rand(i, 3) * 8 + edge * 9;
          const kind = Math.floor(rand(i, 4) * 4);
          const fill = pick(colors, i, 5);
          const lean = (rand(i, 6) - 0.5) * 26;
          return (
            <g key={i} transform={`translate(${x} 322)`}>
              <g className="sc-sway" style={vars({ "--sway": `${2 + rand(i, 7) * 3}deg`, "--sway-time": `${4 + rand(i, 8) * 4}s` })}>
                <path d={`M0 0Q${lean} ${-h * 0.5} 0 ${-h}`} stroke={stem} strokeWidth="3" fill="none" />
                <path d={`M${lean * 0.4} ${-h * 0.35}q16-4 20-20q-18 2-20 20Z`} fill={stem} />
                <path d={`M${lean * 0.4} ${-h * 0.22}q-16-4-20-20q18 2 20 20Z`} fill={stem} />
                <g transform={`translate(0 ${-h})`}>
                  {kind === 0 && <Bloom petals={12} r={size} width={size * 0.19} fill={fill} />}
                  {kind === 1 && <Bloom petals={5} r={size} width={size * 0.4} fill={fill} center={dark ? "#fff3c4" : "#5b3346"} />}
                  {kind === 2 && (
                    <path
                      d="M0 10C-14 8-13-8-11-16q6 3 6 6 1-8 5-12 4 4 5 12 0-3 6-6C13-8 14 8 0 10Z"
                      fill={fill}
                      transform={`scale(${size / 15})`}
                    />
                  )}
                  {kind === 3 &&
                    range(7).map((k) => (
                      <circle key={k} cx={k % 2 ? 4 : -4} cy={k * 7 - 6} r={5.5 - Math.abs(3 - k) * 0.5} fill={fill} />
                    ))}
                </g>
              </g>
            </g>
          );
        })}
        <path d="M0 304Q360 278 720 300T1440 290V320H0Z" fill={near} />
      </Ground>
    </>
  );
}
