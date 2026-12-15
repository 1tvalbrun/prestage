"use client";

import Link from "next/link";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/sections/SiteNav";

/** What error.tsx and global-error.tsx show: the 404's layout, a plain message, and a way to retry
 *  or leave. The error itself is never shown; Next logs it. */
export function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <title>Something went wrong | Prestage</title>
      <SiteNav page="other" />
      <main className="faq-main" style={{ minHeight: "50vh", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "24px" }}>
        <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Error</div>
        <h1 className="serif h-faq" style={{ margin: "0", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#111318" }}>Something went wrong.</h1>
        <p style={{ margin: "0", maxWidth: "520px", fontSize: "18px", lineHeight: "1.55", color: "#4E545E" }}>This page didn&apos;t load properly. Trying again usually fixes it.</p>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button type="button" className="btn-primary" onClick={reset} style={{ border: "0", font: "inherit", fontWeight: "600", cursor: "pointer" }}>Try again</button>
          <Link href="/" className="btn-ghost">Back to Prestage</Link>
        </div>
      </main>
      <Footer page="other" />
    </>
  );
}
