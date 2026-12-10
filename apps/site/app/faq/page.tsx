import type { Metadata } from "next";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/sections/SiteNav";
import { FAQ_GROUPS, faqStructuredData } from "@/lib/faq";
import { CTA } from "@/lib/links";
import { CONTACT_EMAIL, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/faq",
  title: "FAQ | Prestage",
  description:
    "How Prestage works: your live AI counterpart, what you need to start, how long a session lasts, what happens to your materials and your privacy, accuracy, and pricing.",
});

export default function FaqPage() {
  return (
    <>
      <SiteNav page="faq" />
      <main className="faq-main">
        <div className="faq-head">
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>FAQ</div>
            <h1 className="serif h-faq" style={{ margin: "0", lineHeight: "1.02", fontWeight: "400", letterSpacing: "-0.02em", color: "#111318" }}>Questions, answered.</h1>
          </div>
          <p className="faq-lede" style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#4E545E" }}>Something we didn&apos;t cover? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        </div>
        {FAQ_GROUPS.map((group) => (
          <div key={group.label} className="faq-group">
            <h2 className="mono faq-label" style={{ margin: "0", fontSize: "11px", fontWeight: "400", color: "#6B7079" }}>{group.label}</h2>
            <div className="faq-list">
              {group.items.map((item) => (
                <details key={item.q} className="faq-item" style={{ borderRadius: "14px", background: "#FFFFFF", border: "1px solid #E4E2DC", padding: "0px 24px" }}>
                  <summary className="faq-q">
                    {item.q}
                    <span style={{ width: "32px", height: "32px", borderRadius: "8px", background: "#F3F2EE", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                      <svg className="pm" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="#111318" strokeWidth="1.6" strokeLinecap="round"></path></svg>
                    </span>
                  </summary>
                  <div className="faq-a"><div><p style={{ margin: "0px", padding: "0px 0px 22px", maxWidth: "680px", fontSize: "16px", lineHeight: "1.6", color: "#4E545E" }}>{item.a}</p></div></div>
                </details>
              ))}
            </div>
          </div>
        ))}
        <div className="faq-cta" style={{ marginTop: "32px", borderRadius: "20px", background: "#0D0F13" }}>
          <h2 className="serif" style={{ margin: "0", fontSize: "40px", lineHeight: "1.1", fontWeight: "400", color: "#F3F4F6" }}>The interview before the interview.</h2>
          <a href={CTA.url()} style={{ height: "52px", padding: "0 24px", borderRadius: "12px", background: "#2459E0", color: "#fff", display: "flex", alignItems: "center", fontWeight: "600", fontSize: "16px", textDecoration: "none", flex: "none" }}>{CTA.label}</a>
        </div>
      </main>
      <Footer page="faq" />
      <FaqAccordion />
      <JsonLd data={faqStructuredData(FAQ_GROUPS)} />
    </>
  );
}
