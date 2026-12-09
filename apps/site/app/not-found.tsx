import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/sections/SiteNav";

// No robots tag here: Next marks every 404 response noindex itself.
export const metadata: Metadata = { title: "Page not found | Prestage" };

export default function NotFound() {
  return (
    <>
      <SiteNav page="other" />
      <main className="faq-main" style={{ minHeight: "50vh", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "24px" }}>
        <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>404</div>
        <h1 className="serif h-faq" style={{ margin: "0", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#111318" }}>This room doesn&apos;t exist.</h1>
        <p style={{ margin: "0", maxWidth: "520px", fontSize: "18px", lineHeight: "1.55", color: "#4E545E" }}>The page you were looking for isn&apos;t here. It may have moved, or the link may be wrong.</p>
        <Link href="/" className="btn-primary">Back to Prestage</Link>
      </main>
      <Footer page="other" />
    </>
  );
}
