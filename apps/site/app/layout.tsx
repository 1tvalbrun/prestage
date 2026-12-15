import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { INLINE_SCRIPTS } from "@/lib/inline-scripts";
import { SITE_URL } from "@/lib/seo";
import { FONT_VARIABLES } from "./fonts";
import "./globals.css";
import "./shot.css";
import "./sections.css";

// Each page sets its own title, description, canonical URL and social cards (lib/seo.ts).
export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { themeColor: "#F5F4F0" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the scripts below add data attributes to <html> before React hydrates.
    <html lang="en" className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        {/* Hashed into the Content-Security-Policy (next.config.ts), so they must be rendered exactly as written. */}
        {INLINE_SCRIPTS.map((script) => (
          <script key={script} dangerouslySetInnerHTML={{ __html: script }} />
        ))}
      </head>
      <body>{children}</body>
    </html>
  );
}
