import localFont from "next/font/local";

// Fonts are part of the shot's geometry: the 30% dive is aimed from the caption's measured
// width in Inter 500 26px (HANDOFF.md rule 3). Only the weights and styles the pages render are
// loaded, latin only:
// - Inter 400, 500, 600 (the one <b>, weight 700, renders with the 600 face, as it always has).
// - JetBrains Mono 400.
// - Newsreader 400, roman and italic, keeping the optical-size axis, so the big headlines get
//   the display cut: Google Fonts' latin files for Newsreader:ital,opsz,wght@0,6..72,400;1,6..72,400
//   (v26).
// All are Google Fonts' own latin files (SIL Open Font License, OFL-*.txt), kept in the repo and
// served through next/font/local, so a build never fetches fonts. Inter's is the variable file,
// declared at each weight as Google's CSS declares it. Each face keeps Google's latin unicode-range
// (written out twice: font loader options must be literals),
// so the characters outside it (→, ↳, ✓) still fall back to system fonts, as they always have.
const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-wght.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-wght.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-latin-wght.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-inter",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});
const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin-400-opsz.woff2", weight: "400", style: "normal" },
    { path: "./fonts/newsreader-latin-400-italic-opsz.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-newsreader",
  adjustFontFallback: "Times New Roman",
});
const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin-400.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-mono",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

// On <html> in the root layout, and in global-error.tsx, which replaces it.
export const FONT_VARIABLES = `${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`;
