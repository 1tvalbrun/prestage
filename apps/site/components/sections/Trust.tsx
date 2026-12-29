import type { ReactNode } from "react";
import { PortraitCircle } from "@/components/Portrait";
import { LANES } from "@/lib/lanes";

// The audit lane: the question and the policy lines are the same ones its lane screen shows in the shot.
const { counterpart, question, doc } = LANES[3];

const ICON = { width: "40px", height: "40px", borderRadius: "10px", background: "#fff", border: "1px solid #E4E2DC", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" } as const;

function Point({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: "16px", padding: "22px 0px", borderTop: "1px solid #E4E2DC" }}>
      <span style={ICON}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#111318" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
      </span>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <h3 style={{ margin: "0", fontSize: "17px", fontWeight: "600", color: "#111318" }}>{title}</h3>
        <span style={{ fontSize: "15px", lineHeight: "1.55", color: "#4E545E" }}>{children}</span>
      </div>
    </div>
  );
}

export function Trust() {
  return (
    <section id="trust" className="sec-pad trust-grid">
      <div className="rv trust-list" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Trust</div>
        <h2 className="serif h-section" style={{ margin: "0 0 24px", lineHeight: "1.05", fontWeight: "400", letterSpacing: "-0.015em", color: "#111318" }}>It never makes things up about you.</h2>
        <Point title="Grounded in your materials" icon={<><path d="M4 5h16M4 10h10M4 15h7"></path><path d="M15 14l3 3 4-5"></path></>}>
          It only asks what it can cite. Gaps become questions, not guesses.
        </Point>
        <Point title="Your materials stay yours" icon={<><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></>}>
          We keep the text, not the file. Deleting the practice or your account deletes it. Your data is scoped to your account; other users cannot see it.
        </Point>
        <Point title="Honest about what it is" icon={<><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path></>}>
          An AI-generated practice simulation. It can be wrong, and it tells you so.
        </Point>
      </div>
      <div className="rv trust-card" style={{ borderRadius: "20px", background: "#FFFFFF", border: "1px solid #E4E2DC", boxShadow: "0 20px 60px rgba(17,19,24,.06)", display: "flex", flexDirection: "column", gap: "22px" }}>
        <div className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>What it said</div>
        <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
          <PortraitCircle portrait={counterpart.portrait} size={40} alt={`${counterpart.name}, ${counterpart.role.toLowerCase()}`} loading="lazy" />
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <span style={{ fontSize: "19px", lineHeight: "1.45", fontWeight: "500", color: "#111318" }}>“{question}”</span>
            <span className="mono" style={{ alignSelf: "flex-start", fontSize: "10px", padding: "4px 8px", borderRadius: "5px", background: "#EEF0F3", color: "#3F444D" }}>↳ Cites your access control policy · §4.2</span>
          </div>
        </div>
        <div style={{ marginLeft: "19px", paddingLeft: "33px", borderLeft: "2px dashed #D9D7D1", display: "flex", flexDirection: "column", gap: "8px" }}>
          <span className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>Where it came from</span>
          <div style={{ padding: "12px 14px", borderRadius: "10px", border: "1px solid #E4E2DC", fontSize: "15px", color: "#4E545E", display: "flex", flexDirection: "column", gap: "6px" }}>
            <span>{doc.lines[1]}</span>
            <span style={{ padding: "4px 8px", margin: "0 -8px", borderRadius: "5px", background: "#FCE7A8", color: "#111318", fontWeight: "600" }}>{doc.lines[2]}</span>
            <span>{doc.lines[3]}</span>
          </div>
        </div>
        <div style={{ height: "1px", background: "#EFEDE8" }}></div>
        <div className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>What it didn&apos;t have</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#111318" }}><span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#D99A1E", flex: "none" }}></span>Nothing in your materials shows the last review&apos;s results</div>
          <div style={{ display: "flex", gap: "10px", fontSize: "15px", lineHeight: "1.5", color: "#4E545E" }}><span style={{ color: "#111318", fontWeight: "600", whiteSpace: "nowrap" }}>So it asked:</span><span>“Can you show me the evidence from your most recent review?”</span></div>
          <span className="mono" style={{ fontSize: "10px", color: "#1F8A4C" }}>A question, never a guess</span>
        </div>
      </div>
    </section>
  );
}
