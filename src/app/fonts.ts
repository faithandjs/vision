import {
  Anton,
  Bagel_Fat_One,
  Caprasimo,
  Fraunces,
  Inter,
  Instrument_Serif,
  Lora,
  Nunito,
  Pacifico,
  Patrick_Hand,
  Pixelify_Sans,
  Rye,
  Tilt_Neon,
} from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});

// Scene display fonts and the extra choices in lib/fonts.ts. Not preloaded: the
// browser only downloads the ones in use.
const flowers = Fraunces({ subsets: ["latin"], axes: ["SOFT", "WONK"], preload: false, variable: "--font-flowers" });
const desert = Rye({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-desert" });
const jungle = Caprasimo({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-jungle" });
const party = Bagel_Fat_One({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-party" });
const club = Tilt_Neon({ subsets: ["latin"], preload: false, variable: "--font-club" });
const gym = Anton({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-gym" });
const ocean = Pacifico({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-ocean" });
const arcade = Pixelify_Sans({ subsets: ["latin"], preload: false, variable: "--font-arcade" });
const hand = Patrick_Hand({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-hand" });
const round = Nunito({ subsets: ["latin"], preload: false, variable: "--font-round" });
const book = Lora({ subsets: ["latin"], preload: false, variable: "--font-book" });

export const fontVariables = [inter, serif, flowers, desert, jungle, party, club, gym, ocean, arcade, hand, round, book]
  .map((f) => f.variable)
  .join(" ");
