import { PortraitCircle } from "@/components/Portrait";
import { INTERVIEW } from "@/lib/lanes";
import { CTA } from "@/lib/links";

export function EScene({ inert }: { inert: boolean }) {
  return (
    <div className="escene" inert={inert} style={{ position: "absolute", inset: "0px", transformOrigin: "800px 152px" }}>
    {/* ============ THE RESUME (you come out of the 30%) ============ */}
    <div className="resume" style={{ position: "absolute", inset: "0px", opacity: "0", transformOrigin: "728.02px 649px" }}>
    
     <div className="brief-card" style={{ opacity: "0", position: "absolute", left: "760px", top: "112px", width: "560px", height: "740px", boxSizing: "border-box", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E4E2DC", boxShadow: "0 20px 60px rgba(17,19,24,.08)" }}>
      <div style={{ position: "absolute", left: "24px", right: "24px", top: "22px", height: "36px", display: "flex", alignItems: "center", gap: "12px" }}>
       {/* Nudged 1px up-left: the card's 1px border put the mock's circle at (785, 137), but the live
          frame grows from (784, 136) around the .escene origin (800, 152), so the circle peeked out
          behind the growing frame by up to 53px. */}
       <PortraitCircle portrait={INTERVIEW.counterpart.portrait} size={32} style={{ left: "-1px", top: "-1px" }} playback={{ role: "brief" }} />
       <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <span style={{ fontSize: "14px", fontWeight: "600", color: "#111318" }}>What the interviewer will read</span>
        <span style={{ fontSize: "12px", color: "#6B7079" }}>Assembled from your materials</span>
       </div>
      </div>
      <div style={{ position: "absolute", left: "24px", right: "24px", bottom: "18px", fontFamily: "var(--font-newsreader), Georgia, serif", fontStyle: "italic", fontSize: "14px", color: "#5B616B" }}>Only what you put here makes it in; gaps become questions, not guesses.</div>
     </div>
    
     <div className="paper" style={{ position: "absolute", left: "610.52px", top: "251px", width: "820px", height: "1000px", background: "#FFFFFF", borderRadius: "6px", transformOrigin: "0px 0px", fontSize: "17px", lineHeight: "28px", color: "#2A2E35" }}>
      <ResumeLines />
     </div>
    </div>
    
    {/* ============ PULL BACK: what it read ============ */}
    <div className="e-left" data-shot-at="0.47" style={{ opacity: "0", position: "absolute", left: "120px", top: "236px", width: "560px", display: "flex", flexDirection: "column", gap: "24px" }}>
     <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Before the first question</div>
     <h2 className="serif" style={{ margin: "0", fontSize: "56px", lineHeight: "1.05", fontWeight: "400", letterSpacing: "-0.015em", color: "#111318" }}>Your counterpart only asks what your materials can back up.</h2>
     <p style={{ margin: "0", width: "500px", fontSize: "18px", lineHeight: "1.55", color: "#4E545E" }}>Upload your resume and the job description. It reads everything before the first question, and every question traces back to a line you gave it.</p>
     <div className="e-cta" style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
      <a href={CTA.url()} className="btn-primary">{CTA.label}</a>
      <a href="#how" className="btn-ghost">See how a session works</a>
     </div>
    </div>
    
    </div>
  );
}

/** The resume's contents, in paper coordinates. Also drawn, enlarged, by the zoom-out overlays (ZoomOverlays.tsx). */
export function ResumeLines() {
  return (
    <>
      <div style={{ position: "absolute", left: "72px", top: "60px", fontSize: "30px", lineHeight: "36px", fontWeight: "600", color: "#111318" }}>Jordan Ellis</div>
      <div style={{ position: "absolute", left: "72px", top: "102px", fontSize: "14px", color: "#6B7079" }}>Product Analyst · Austin, TX · jordan@example.com</div>
      <div style={{ position: "absolute", left: "72px", right: "72px", top: "146px", height: "1px", background: "#E4E2DC" }}></div>
      <div className="mono" style={{ position: "absolute", left: "72px", top: "166px", fontSize: "11px", color: "#6B7079" }}>Experience</div>
      <div style={{ position: "absolute", left: "72px", right: "72px", top: "196px", display: "flex", justifyContent: "space-between" }}><span style={{ fontWeight: "600", color: "#111318" }}>Senior Product Analyst · Kestrel Apps</span><span style={{ color: "#6B7079", fontSize: "15px" }}>2022 – Present</span></div>
      <div style={{ position: "absolute", left: "72px", width: "676px", top: "244px", display: "flex", gap: "12px" }}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Owned weekly retention and activation reporting for the product, design and lifecycle teams</span></div>
      <div style={{ position: "absolute", left: "72px", width: "676px", top: "314px", display: "flex", gap: "12px" }}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Defined the company&apos;s first cohort-based retention metric with data engineering</span></div>
      <div style={{ position: "absolute", left: "72px", width: "676px", top: "384px", display: "flex", gap: "12px" }}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}><span className="r-chip" style={{ display: "inline-block", width: "3em", textAlign: "center", fontWeight: "600", color: "#0D0F13", borderRadius: "4px" }}>30%</span> increase in 90-day retention after rebuilding onboarding with the lifecycle team</span></div>
      <div style={{ position: "absolute", left: "72px", width: "676px", top: "454px", display: "flex", gap: "12px" }}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Ran 40+ onboarding and pricing experiments; wrote the team&apos;s experiment readout template</span></div>
      <div style={{ position: "absolute", left: "72px", right: "72px", top: "536px", display: "flex", justifyContent: "space-between" }}><span style={{ fontWeight: "600", color: "#111318" }}>Product Analyst · Halden Health</span><span style={{ color: "#6B7079", fontSize: "15px" }}>2019 – 2022</span></div>
      <div style={{ position: "absolute", left: "72px", width: "676px", top: "584px", display: "flex", gap: "12px" }}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Built the appointment funnel model used in quarterly planning</span></div>
      <div style={{ position: "absolute", left: "72px", width: "676px", top: "626px", display: "flex", gap: "12px" }}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Cut monthly reporting time from three days to one with automated SQL pipelines</span></div>
      <div className="mono" style={{ position: "absolute", left: "72px", top: "712px", fontSize: "11px", color: "#6B7079" }}>Skills</div>
      <div style={{ position: "absolute", left: "72px", right: "72px", top: "740px", color: "#4E545E" }}>SQL, Python, Amplitude, Looker, experiment design, cohort analysis</div>
    </>
  );
}
