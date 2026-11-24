import type { Metadata } from "next";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Footer } from "@/components/sections/Footer";
import { SiteNav } from "@/components/sections/SiteNav";

export const metadata: Metadata = {
  title: "FAQ | Prestage",
  alternates: { canonical: "/faq" },
};

const GROUPS: { label: string; items: { q: string; a: string }[] }[] = [
  {
    label: "The experience",
    items: [
      { q: "Is it a real person?", a: "No. Your counterpart is an AI-generated character that talks with you live, face to face. It's built to feel real so the pressure does too." },
      { q: "What do I need?", a: "A computer with a camera and a microphone, and a recent browser. [Confirm supported browsers and devices before launch.]" },
      { q: "How long is a session?", a: "[Session length by plan. Confirm before launch.]" },
      { q: "Which rooms can I practice?", a: "Job interviews, founder pitches, sales pitches and audit prep." },
    ],
  },
  {
    label: "Your materials",
    items: [
      { q: "What happens to my resume or deck?", a: "Your counterpart reads it to prepare and to cite its questions. [How it's stored, who can see it, and how to delete it. Confirm before launch.]" },
      { q: "Can it be wrong?", a: "Yes. It's a practice simulation, not professional advice. Every point in the debrief shows the words or materials it came from, so you can check it yourself." },
    ],
  },
  {
    label: "Plans",
    items: [
      { q: "What does it cost?", a: "Start free. Paid plans are for when you want more sessions. [Final pricing at launch.]" },
      { q: "Can my team use it?", a: "Reach out at hello@prestageprep.ai and tell us what your team is preparing for." },
    ],
  },
];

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
          <p className="faq-lede" style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#4E545E" }}>Something we didn&apos;t cover? Write to <a href="mailto:hello@prestageprep.ai">hello@prestageprep.ai</a>.</p>
        </div>
        {GROUPS.map((group) => (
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
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h2 className="serif" style={{ margin: "0", fontSize: "40px", lineHeight: "1.1", fontWeight: "400", color: "#F3F4F6" }}>The interview before the interview.</h2>
            <span className="mono" style={{ fontSize: "11px", color: "#8A919C" }}>Invite-only beta</span>
          </div>
          <a href="#" style={{ height: "52px", padding: "0 24px", borderRadius: "12px", background: "#2459E0", color: "#fff", display: "flex", alignItems: "center", fontWeight: "600", fontSize: "16px", textDecoration: "none", flex: "none" }}>Request access</a>
        </div>
      </main>
      <Footer page="faq" />
      <FaqAccordion />
    </>
  );
}
