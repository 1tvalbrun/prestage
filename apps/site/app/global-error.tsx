"use client";

import { ErrorPage } from "@/components/ErrorPage";
import { FONT_VARIABLES } from "./fonts";
import "./globals.css";
import "./sections.css";

// When the root layout itself fails: this replaces it, so it brings its own <html>, fonts and styles.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" className={FONT_VARIABLES}>
      <body>
        <ErrorPage reset={reset} />
      </body>
    </html>
  );
}
