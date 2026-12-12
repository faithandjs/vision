import { Ground, Stars, vars, type SceneProps } from "./parts";

function Cactus({ x, y, scale, body, rib, bloom }: { x: number; y: number; scale: number; body: string; rib: string; bloom?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinecap="round" fill="none">
      <path d="M0 10V-120M0-38h-20a14 14 0 0 1-14-14v-26M0-56h18a14 14 0 0 0 14-14v-28" stroke={body} strokeWidth="23" />
      <path d="M-5 6v-124M5 6v-124M-34-50v-28M32-68v-30" stroke={rib} strokeWidth="1.8" strokeDasharray="7 6" />
      {bloom && (
        <g fill={bloom}>
          <circle cx="-6" cy="-132" r="6" />
          <circle cx="5" cy="-134" r="7" />
          <circle cx="32" cy="-110" r="6" />
        </g>
      )}
    </g>
  );
}

/** Golden hour on the dunes, or a purple, star-filled night. */
export default function Desert({ dark }: SceneProps) {
  const c = dark
    ? { mesa: "#3d2150", mesa2: "#4a2757", back: "#552c59", mid: "#40204c", front: "#2c1539", cactus: "#1e3a41", rib: "#4d7f78", bloom: "#ff7eb0" }
    : { mesa: "#f0b78c", mesa2: "#e9a278", back: "#f3bd84", mid: "#eca768", front: "#de8d50", cactus: "#4f8a6d", rib: "#8cc09c", bloom: "#f25c82" };
  return (
    <>
      {dark ? (
        <>
          <Stars count={90} />
          <span className="sc-shooting-star" />
          <svg viewBox="0 0 100 100" className="absolute top-[14%] right-[7%] w-20 sm:w-28">
            <path d="M62 8A44 44 0 1 0 92 66 36 36 0 0 1 62 8Z" fill="#ffe9c4" />
          </svg>
        </>
      ) : (
        <div className="absolute right-[-3rem] bottom-[20vh] size-44 rounded-full bg-[#ffc861] shadow-[0_0_0_26px_rgb(255_200_97/0.28),0_0_0_60px_rgb(255_200_97/0.16)] sm:right-[5%] sm:size-60" />
      )}
      <Ground height="38vh">
        <path d="M40 320V150l16-14h150l14 22 30 12v150ZM250 320V196l12-10h66l10 16v118Z" fill={c.mesa} />
        <path d="M1080 320V190l14-12h60v-30l12-10h116l16 26 34 10v146Z" fill={c.mesa2} />
        <path d="M0 236Q240 180 520 238T1010 226 1440 236V320H0Z" fill={c.back} />
        <Cactus x={455} y={244} scale={0.42} body={c.cactus} rib={c.rib} />
        <Cactus x={905} y={240} scale={0.5} body={c.cactus} rib={c.rib} bloom={c.bloom} />
        <path d="M0 270Q330 214 720 272T1440 250V320H0Z" fill={c.mid} />
        <Cactus x={128} y={262} scale={1.25} body={c.cactus} rib={c.rib} bloom={c.bloom} />
        <Cactus x={1308} y={270} scale={1.45} body={c.cactus} rib={c.rib} bloom={c.bloom} />
        <Cactus x={1190} y={274} scale={0.72} body={c.cactus} rib={c.rib} />
        <path d="M0 296Q420 256 860 300T1440 284V320H0Z" fill={c.front} />
        <path d="M60 304q180-26 380-8M960 306q200-18 420-10" stroke={c.back} strokeWidth="2" fill="none" opacity=".6" />
      </Ground>
      <div className="sc-tumble" style={vars({ "--cross": "26s" })}>
        <svg viewBox="0 0 60 60" className="sc-tumble-spin w-11 sm:w-14">
          <g fill="none" stroke={dark ? "#a3756f" : "#9a5f35"} strokeWidth="2.2">
            <circle cx="30" cy="30" r="25" />
            <ellipse cx="30" cy="30" rx="24" ry="11" transform="rotate(25 30 30)" />
            <ellipse cx="30" cy="30" rx="24" ry="13" transform="rotate(85 30 30)" />
            <ellipse cx="30" cy="30" rx="23" ry="9" transform="rotate(140 30 30)" />
            <path d="M12 16q18 10 36 28M14 44q14-22 34-30M30 5q-8 24 4 50" />
          </g>
        </svg>
      </div>
    </>
  );
}
