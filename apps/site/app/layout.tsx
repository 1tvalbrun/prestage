import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";
import "./shot.css";
import "./sections.css";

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

// The sharp zoom overlays (ZoomOverlays.tsx) cost frames and GPU memory, so they only show on
// viewports at least 1200px wide with at least 4GB of memory (or where the browser doesn't say).
// Decided once, in <head>, before the shot first paints, so they never appear or vanish mid-scroll.
// Without the attribute (or without JS) the shot plays as it did before the overlays.
const ZOOM_OVERLAYS_GATE = `{
  const memory = navigator.deviceMemory;
  if (matchMedia("(min-width: 1200px)").matches && (memory === undefined || memory >= 4)) document.documentElement.dataset.zoomOverlays = "";
}`;

// Arriving from another page at a section (/faq → /#how): the page is put at the section before it
// shows, then fades in (globals.css). Reduced motion: the browser's own instant jump, no fade.
const ARRIVAL = `if (location.hash.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const root = document.documentElement;
  root.dataset.arriving = "";
  addEventListener("DOMContentLoaded", () => {
    let target = null;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}
    if (target) target.scrollIntoView({ block: "start" });
    root.dataset.arrived = "";
    getComputedStyle(document.body).opacity; // settle the hidden state, so showing it transitions
    delete root.dataset.arriving;
  });
}`;

// Each page sets its own title, description, canonical URL and social cards (lib/seo.ts).
export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { themeColor: "#F5F4F0" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the scripts below add data attributes to <html> before React hydrates.
    <html lang="en" className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ZOOM_OVERLAYS_GATE }} />
        <script dangerouslySetInnerHTML={{ __html: ARRIVAL }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
