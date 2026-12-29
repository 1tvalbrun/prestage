import type { ReactNode } from "react";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/sections/SiteNav";

// The dates are calendar days, so they're formatted in UTC to read the same everywhere.
const LONG_DATE = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

/** /privacy and /terms: the FAQ's header and footer around the policy text (.legal in sections.css). */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <SiteNav page="other" />
      <main className="faq-main">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px", paddingBottom: "56px" }}>
          <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Legal</div>
          <h1 className="serif h-faq" style={{ margin: "0", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#111318" }}>{title}</h1>
          <p style={{ margin: "0", fontSize: "15px", color: "#6B7079" }}>
            Last updated <time dateTime={updated}>{LONG_DATE.format(new Date(updated))}</time>
          </p>
        </div>
        <div className="legal">{children}</div>
      </main>
      <Footer page="other" />
    </>
  );
}
