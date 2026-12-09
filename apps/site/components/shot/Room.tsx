import { PortraitMedia } from "@/components/Portrait";
import { VideoToggle } from "@/components/VideoToggle";
import { Wordmark } from "@/components/Wordmark";
import { INTERVIEW } from "@/lib/lanes";

export function Room({ inert }: { inert: boolean }) {
  return (
    <div className="room" inert={inert} style={{ position: "absolute", inset: "0px", transformOrigin: "728.02px 649px" }}>
     <div className="chrome" inert style={{ position: "absolute", inset: "0px", opacity: "0", transformOrigin: "720px 450px" }}>
      {/* top bar */}
      <div style={{ position: "absolute", left: "0px", top: "0px", width: "1440px", height: "56px", boxSizing: "border-box", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1E232B", background: "#0F1217" }}>
       {/* fixed to the old icon + text lockup's box (96.66 × 22) so the centred session label doesn't move */}
       <div style={{ display: "flex", alignItems: "center", width: "96.66px", height: "22px" }}>
        <Wordmark variant="dark" height={22} />
       </div>
       <div className="mono" style={{ fontSize: "11px", color: "#8A919C" }}>Session 1 · <span style={{ color: "#D7DBE1" }}>Product Analyst · Kestrel Apps</span> · Interview</div>
       <span style={{ height: "34px", padding: "0 14px", border: "1px solid #2A303A", borderRadius: "8px", display: "flex", alignItems: "center", color: "#D7DBE1", fontSize: "13px" }}>Leave room</span>
      </div>
    
      {/* left rail */}
      <div style={{ position: "absolute", left: "0px", top: "56px", width: "232px", height: "844px", boxSizing: "border-box", padding: "12px 16px", background: "#0F1217", display: "flex", flexDirection: "column", gap: "12px" }}>
       <div style={{ height: "132px", borderRadius: "10px", background: "#1C2129", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="16" r="8" fill="none" stroke="#5B6470" strokeWidth="2"></circle><path d="M8 40c2-8 8-12 14-12s12 4 14 12" fill="none" stroke="#5B6470" strokeWidth="2"></path></svg>
        <span className="mono" style={{ position: "absolute", left: "8px", bottom: "6px", fontSize: "9px", color: "#C9CED6" }}>You · Candidate</span>
       </div>
       <button type="button" style={{ height: "36px", borderRadius: "8px", border: "1px solid #2A303A", background: "transparent", color: "#D7DBE1", font: "500 13px var(--font-inter), sans-serif" }}>Mute</button>
       <div className="mono" style={{ fontSize: "10px", color: "#8A919C", marginTop: "8px" }}>If you&apos;re stuck, start with</div>
       <div style={{ padding: "10px 12px", borderRadius: "6px", background: "#1A1F27", color: "#C9CED6", fontSize: "12px" }}>The baseline was…</div>
       <div style={{ padding: "10px 12px", borderRadius: "6px", background: "#1A1F27", color: "#C9CED6", fontSize: "12px" }}>We measured it by…</div>
       <div style={{ padding: "10px 12px", borderRadius: "6px", background: "#1A1F27", color: "#C9CED6", fontSize: "12px" }}>What I&apos;d do differently…</div>
      </div>
    
      {/* right panel */}
      <div style={{ position: "absolute", left: "1120px", top: "56px", width: "320px", height: "844px", boxSizing: "border-box", padding: "20px", background: "#0F1217", borderLeft: "1px solid #1E232B", display: "flex", flexDirection: "column", gap: "16px" }}>
       <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#8A919C" }}><span>Live transcript</span><span>3 turns</span></div>
       <div className="t1" style={{ opacity: "0", display: "flex", flexDirection: "column", gap: "6px" }}>
        <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#8A919C" }}><span>{INTERVIEW.counterpart.name}</span><span>00:04</span></div>
        <div style={{ fontSize: "13px", lineHeight: "1.5", color: "#E6E8EC" }}>Thanks for coming in. I went through your resume and the role notes before we started.</div>
       </div>
       <div className="t2" style={{ opacity: "0", display: "flex", flexDirection: "column", gap: "6px" }}>
        <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#7EA2FF" }}><span>You</span><span>00:11</span></div>
        <div style={{ fontSize: "13px", lineHeight: "1.5", color: "#C9CED6" }}>Happy to be here. I&apos;ve spent the last three years on growth analytics at Kestrel, mostly onboarding and retention.</div>
       </div>
       <div className="t3" style={{ opacity: "0", display: "flex", flexDirection: "column", gap: "8px" }}>
        <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#8A919C" }}><span>{INTERVIEW.counterpart.name}</span><span>00:31</span></div>
        <div style={{ fontSize: "13px", lineHeight: "1.5", color: "#E6E8EC" }}>I see you increased retention by 30%. I&apos;m curious, how did you measure that?</div>
        <span className="cite mono" style={{ alignSelf: "flex-start", fontSize: "9px", padding: "4px 8px", borderRadius: "5px", border: "1px solid #2A303A", color: "#8A919C" }}>↳ Cites your resume · Experience, line 3</span>
       </div>
       <div style={{ height: "1px", background: "#1E232B", marginTop: "4px" }}></div>
       <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#8A919C" }}><span>Live notes</span><span>2</span></div>
       <div className="n1" style={{ opacity: "0", display: "flex", gap: "8px", fontSize: "12px", lineHeight: "1.5", color: "#C9CED6" }}><span style={{ color: "#F2B84B", fontWeight: "600" }}>?</span><span>Expect follow-ups on the baseline and how the cohort was defined.</span></div>
       <div className="n2" style={{ opacity: "0", display: "flex", gap: "8px", fontSize: "12px", lineHeight: "1.5", color: "#C9CED6" }}><span style={{ color: "#F2B84B", fontWeight: "600" }}>?</span><span>Have the time window ready: the resume says 90-day retention.</span></div>
       <div style={{ marginTop: "auto", fontFamily: "var(--font-newsreader), Georgia, serif", fontStyle: "italic", fontSize: "12px", color: "#6E7581" }}>AI-generated observations. Review critically.</div>
      </div>
    
      {/* bottom bar */}
      <div style={{ position: "absolute", left: "248px", top: "792px", width: "856px", height: "52px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
       <span className="reveal mono" style={{ opacity: "0", fontSize: "11px", color: "#C9CED6" }}>She&apos;s AI. <span style={{ color: "#8A919C" }}>The question is real.</span></span>
       <span style={{ height: "38px", padding: "0 16px", borderRadius: "8px", background: "#E2614A", color: "#fff", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: "600" }}>End session →</span>
      </div>
     </div>
    
     {/* the face frame: hero card → full bleed → room video */}
     <div className="frame" style={{ position: "absolute", left: "776px", top: "120px", width: "584px", height: "700px", borderRadius: "24px", overflow: "hidden", background: "#2A2724" }}>
      <PortraitMedia portrait={INTERVIEW.counterpart.portrait} alt="An AI interviewer looking straight at the camera" fetchPriority="high" playback={{ role: "room" }} />
      <div style={{ position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "60%", background: "linear-gradient(to top, rgba(10,11,14,.82), rgba(10,11,14,0))" }}></div>
    
      {/* hero caption (wraps, card-sized) */}
      <div className="hero-cap" style={{ position: "absolute", left: "36px", right: "36px", bottom: "36px", display: "flex", flexDirection: "column", gap: "14px" }}>
       <svg width="34" height="14" viewBox="0 0 34 14" aria-hidden="true"><rect x="0" y="5" width="3" height="4" rx="1.5" fill="#fff"></rect><rect x="6" y="2" width="3" height="10" rx="1.5" fill="#fff"></rect><rect x="12" y="0" width="3" height="14" rx="1.5" fill="#fff"></rect><rect x="18" y="3" width="3" height="8" rx="1.5" fill="#fff"></rect><rect x="24" y="5" width="3" height="4" rx="1.5" fill="#fff"></rect><rect x="30" y="6" width="3" height="2" rx="1" fill="#fff"></rect></svg>
       <div style={{ fontSize: "24px", lineHeight: "1.4", fontWeight: "500", color: "#fff" }}>“I see you increased retention by 30%. I&apos;m curious, how did you measure that?”</div>
      </div>
    
      {/* room overlays */}
      <div className="rec mono" style={{ opacity: "0", position: "absolute", left: "20px", top: "18px", display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#fff" }}><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#E2614A" }}></span>Recording 00:34</div>
      {/* The hero caption above already reads this question out; this copy is for the eye only. */}
      <div className="room-cap" aria-hidden="true" style={{ ...ROOM_CAP_STYLE, left: "36px", top: "562px" }}>
       <RoomCaptionLines />
      </div>
      <div className="room-name" style={{ opacity: "0", position: "absolute", left: "36px", top: "652px", display: "flex", alignItems: "baseline", gap: "14px" }}>
       <span style={{ fontSize: "20px", fontWeight: "600", color: "#fff" }}>{INTERVIEW.counterpart.name}</span>
       <span className="mono" style={{ fontSize: "10px", color: "#C9CED6" }}>{INTERVIEW.counterpart.role} · Speaking</span>
      </div>
      {INTERVIEW.counterpart.portrait.video && <VideoToggle placement="room" />}
     </div>
    </div>
  );
}

/** The room caption's box, minus its position. */
export const ROOM_CAP_STYLE = { opacity: "0", position: "absolute", width: "784px", fontSize: "26px", lineHeight: "38px", fontWeight: "500", color: "#fff", whiteSpace: "nowrap", fontKerning: "none", fontFeatureSettings: "'kern' 0, 'calt' 0", textShadow: "0 1px 12px rgba(0,0,0,.35)" } as const;

/** The room caption's lines. Also drawn, enlarged, by the room's zoom overlay (ZoomOverlays.tsx). */
export function RoomCaptionLines() {
  return (
    <>
      <div>I see you increased retention by <span className="cap-chip" style={{ display: "inline-block", width: "3em", textAlign: "center", fontWeight: "600", borderRadius: "6px", textShadow: "none" }}>30%</span>.</div>
      <div>I&apos;m curious, how did you measure that?</div>
    </>
  );
}
