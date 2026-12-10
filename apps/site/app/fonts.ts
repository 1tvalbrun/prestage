import { Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";

// Fonts are part of the shot's geometry: the 30% dive is aimed from the caption's measured
// width in Inter 500 26px (HANDOFF.md rule 3). Only the weights and styles the pages render are
// loaded, latin only:
// - Inter 400, 500, 600 (the one <b>, weight 700, renders with the 600 face, as it always has).
// - JetBrains Mono 400.
// - Newsreader 400, roman and italic, keeping the optical-size axis, so the big headlines get
//   the display cut. next/font/google can't fix the weight and keep an axis, so these are
//   Google Fonts' own latin files for Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400
//   (v26, SIL Open Font License), served through next/font/local.
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });
const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin-400-opsz.woff2", weight: "400", style: "normal" },
    { path: "./fonts/newsreader-latin-400-italic-opsz.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-newsreader",
  adjustFontFallback: "Times New Roman",
});
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono" });

// On <html> in the root layout, and in global-error.tsx, which replaces it.
export const FONT_VARIABLES = `${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`;
