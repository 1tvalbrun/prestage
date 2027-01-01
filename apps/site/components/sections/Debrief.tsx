import { PortraitCircle } from "@/components/Portrait";
import { INTERVIEW } from "@/lib/lanes";

const firstName = INTERVIEW.counterpart.name.split(" ")[0];

const TODO_ROW = { display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderBottom: "1px solid #EFEDE8", fontSize: "15px", color: "#111318" } as const;
const CHECK = { width: "18px", height: "18px", borderRadius: "50%", background: "#2459E0", color: "#fff", fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center" } as const;
const HIGH = { fontSize: "10px", padding: "2px 6px", borderRadius: "4px", background: "#FCEFD2", color: "#7A5A12" } as const;

export function Debrief() {
  return (
    <section id="debrief" className="sec-debrief" style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
      <div className="rv sec-head">
        <div className="sec-title">
          <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>The debrief</div>
          <h2 className="serif h-section" style={{ margin: "0", lineHeight: "1.05", fontWeight: "400", letterSpacing: "-0.015em", color: "#111318" }}>No scores out of 100. Just what held, what didn&apos;t, and what to do next.</h2>
        </div>
        <p className="sec-lede" style={{ margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#4E545E" }}>What held up quotes your own words back to you, so you can see where it came from.</p>
      </div>

      <div className="rv debrief-card" style={{ borderRadius: "20px", background: "#FFFFFF", border: "1px solid #E4E2DC", boxShadow: "0 20px 60px rgba(17,19,24,.06)", display: "flex", flexDirection: "column", gap: "36px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}><span className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>The debrief · Product Analyst interview</span><span className="mono" style={{ fontSize: "10px", padding: "3px 8px", borderRadius: "4px", background: "#FCEFD2", color: "#7A5A12" }}>Second round</span></div>
          <div className="serif debrief-quote" style={{ lineHeight: "1.3", color: "#111318" }}>“Alright. Send me the cohort breakdown and I&apos;ll set up the next round.”</div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "#5B616B" }}><PortraitCircle portrait={INTERVIEW.counterpart.portrait} size={24} loading="lazy" /><span style={{ color: "#111318", fontWeight: "500", whiteSpace: "nowrap" }}>{INTERVIEW.counterpart.name}</span> spoken at the end of your session</div>
        </div>
        <div className="debrief-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", gap: "16px", fontSize: "10px", color: "#6B7079" }}><span>Under pressure</span><span>Only your actual words count</span></div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: "600", color: "#111318" }}><span style={{ color: "#1F8A4C" }}>✓</span>What held up</div>
            <div className="serif" style={{ fontStyle: "italic", fontSize: "18px", lineHeight: "1.5", color: "#111318" }}>“We counted anyone active in week twelve, and compared that against the cohort from the quarter before the change.”</div>
            <div style={{ fontSize: "13px", color: "#5B616B" }}>A clear definition and a real baseline. That&apos;s what the question was testing.</div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: "600", color: "#111318", marginTop: "8px" }}><span style={{ color: "#C2412D" }}>✕</span>What didn&apos;t</div>
            <div style={{ fontSize: "15px", lineHeight: "1.5", color: "#3F444D" }}>No answer yet for how seasonality affected the comparison.</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", gap: "16px", fontSize: "10px", color: "#6B7079" }}><span>Added to your list</span><span>Uncheck to drop</span></div>
            <div style={{ border: "1px solid #E4E2DC", borderRadius: "12px", overflow: "hidden" }}>
              <div style={TODO_ROW}><span style={CHECK}>✓</span><span style={{ flex: "1" }}>Prepare the cohort breakdown by signup month</span><span className="mono" style={HIGH}>High</span></div>
              <div style={TODO_ROW}><span style={CHECK}>✓</span><span style={{ flex: "1" }}>Have an answer ready on seasonality</span><span className="mono" style={HIGH}>High</span></div>
              <div style={TODO_ROW}><span style={CHECK}>✓</span><span style={{ flex: "1" }}>Lead with &quot;I&quot; for the parts you owned</span><span className="mono" style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "4px", background: "#EEF0F3", color: "#3F444D" }}>Med</span></div>
              <div style={{ padding: "12px 16px", fontSize: "13px", color: "#5B616B", background: "#FAFAF8" }}>✓ {firstName} follows up on these next session.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
