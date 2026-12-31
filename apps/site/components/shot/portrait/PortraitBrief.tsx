import { PortraitCircle } from "@/components/Portrait";
import { INTERVIEW } from "@/lib/lanes";
import { CTA } from "@/lib/links";
import { toPortraitTrack } from "@/lib/track-progress";
import { BRIEF_CARD, PAPER, rectStyle, withSpare } from "./geometry";

const BUTTON = { height: "44px", padding: "0 14px", fontSize: "14px", borderRadius: "10px" } as const;

/** "Before the first question", stacked: the copy on top, the brief card (with the resume the dive
 *  came out of, shrunk into it: paperMovePortrait) full width below. A taller screen's spare height
 *  goes a third above the copy, a third between the copy and the card, and a third below the card. */
export function PortraitBrief({ inert }: { inert: boolean }) {
  return (
    <div className="escene" inert={inert} style={{ position: "absolute", inset: "0px" }}>
      <div className="resume" style={{ position: "absolute", inset: "0px", opacity: "0" }}>
        <div className="brief-card" style={{ opacity: "0", position: "absolute", ...rectStyle(BRIEF_CARD), top: withSpare(BRIEF_CARD.top, 2 / 3), boxSizing: "border-box", borderRadius: "16px", background: "#FFFFFF", border: "1px solid #E4E2DC", boxShadow: "0 20px 60px rgba(17,19,24,.08)" }}>
          <div style={{ position: "absolute", left: "20px", right: "20px", top: "16px", height: "36px", display: "flex", alignItems: "center", gap: "12px" }}>
            <PortraitCircle portrait={INTERVIEW.counterpart.portrait} size={32} playback={{ role: "brief" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "#111318" }}>What the interviewer will read</span>
              <span style={{ fontSize: "12px", color: "#6B7079" }}>Assembled from your materials</span>
            </div>
          </div>
          <div style={{ position: "absolute", left: "20px", right: "20px", bottom: "14px", fontFamily: "var(--font-newsreader), Georgia, serif", fontStyle: "italic", fontSize: "13px", lineHeight: "1.35", color: "#5B616B" }}>Only what you put here makes it in; gaps become questions, not guesses.</div>
        </div>

        <div className="paper" style={{ position: "absolute", ...rectStyle(PAPER), background: "#FFFFFF", borderRadius: "6px", transformOrigin: "0px 0px", overflow: "clip", fontSize: "14px", lineHeight: "21px", color: "#2A2E35" }}>
          <PortraitResumeLines />
          {/* the page runs on below the fold */}
          <div style={{ position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "56px", background: "linear-gradient(to top, #FFFFFF, rgba(255,255,255,0))" }}></div>
          {/* Coming out of the 30%, everything but the chip starts hidden, so the swap from the room's
              chip shows the same thing on both sides; it fades in as the resume zooms out. */}
          <div className="r-veil" style={{ position: "absolute", inset: "0px", zIndex: "1", background: "#FFFFFF", opacity: "0" }}></div>
        </div>
      </div>

      <div className="e-left" data-shot-at={toPortraitTrack(0.4693)} style={{ opacity: "0", position: "absolute", left: "20px", top: withSpare(26, 1 / 3), width: "350px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>Before the first question</div>
        <h2 className="serif" style={{ margin: "0", fontSize: "30px", lineHeight: "1.08", fontWeight: "400", letterSpacing: "-0.015em", textWrap: "balance", color: "#111318" }}>Your counterpart only asks what your materials can back up.</h2>
        <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.5", color: "#4E545E" }}>Upload your resume and the job description. It reads everything before the first question, and every question traces back to a line you gave it.</p>
        <div className="e-cta" style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
          <a href={CTA.url()} className="btn-primary" style={BUTTON}>{CTA.label}</a>
          <a href="#how" className="btn-ghost" style={BUTTON}>See how a session works</a>
        </div>
      </div>
    </div>
  );
}

const BULLET = { display: "flex", gap: "10px", marginTop: "8px" } as const;

/** The resume at phone width, in paper coordinates: the same lines as the desktop's, reflowed. */
function PortraitResumeLines() {
  return (
    <div style={{ padding: "22px 24px" }}>
      <div style={{ fontSize: "22px", lineHeight: "28px", fontWeight: "600", color: "#111318" }}>Jordan Ellis</div>
      <div style={{ marginTop: "2px", fontSize: "11.5px", color: "#6B7079" }}>Product Analyst · Austin, TX · jordan@example.com</div>
      <div style={{ height: "1px", margin: "14px 0", background: "#E4E2DC" }}></div>
      <div className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>Experience</div>
      <div style={{ marginTop: "10px", fontWeight: "600", color: "#111318" }}>Senior Product Analyst · Kestrel Apps</div>
      <div style={{ fontSize: "12px", color: "#6B7079" }}>2022 – Present</div>
      <div style={BULLET}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Owned weekly retention and activation reporting for the product, design and lifecycle teams</span></div>
      <div style={BULLET}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Defined the company&apos;s first cohort-based retention metric with data engineering</span></div>
      <div style={BULLET}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}><span className="r-chip" style={{ position: "relative", zIndex: "2", display: "inline-block", width: "3em", textAlign: "center", fontWeight: "600", color: "#0D0F13", borderRadius: "4px", fontKerning: "none", fontFeatureSettings: "'kern' 0, 'calt' 0" }}>30%</span> increase in 90-day retention after rebuilding onboarding with the lifecycle team</span></div>
      <div style={BULLET}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Ran 40+ onboarding and pricing experiments; wrote the team&apos;s experiment readout template</span></div>
      <div style={{ marginTop: "16px", fontWeight: "600", color: "#111318" }}>Product Analyst · Halden Health</div>
      <div style={{ fontSize: "12px", color: "#6B7079" }}>2019 – 2022</div>
      <div style={BULLET}><span style={{ width: "8px" }}>•</span><span style={{ flex: "1" }}>Built the appointment funnel model used in quarterly planning</span></div>
    </div>
  );
}
