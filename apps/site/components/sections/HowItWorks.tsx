import { Fragment } from "react";
import { PortraitCircle, PortraitMedia } from "@/components/Portrait";
import { VideoToggle } from "@/components/VideoToggle";
import { LANES } from "@/lib/lanes";

// One founder session followed through all five steps (the debrief section above is the interview lane).
const { counterpart } = LANES[1];
const firstName = counterpart.name.split(" ")[0];
const STEPS = ["Brief", "Pre-read", "Counterpart", "Room", "Debrief"];

const CARD = { borderRadius: "20px", background: "#FFFFFF", border: "1px solid #E4E2DC", padding: "16px 16px 28px", display: "flex", flexDirection: "column", gap: "24px" } as const;
const PANEL = { borderRadius: "12px", background: "#F3F2EE", minHeight: "236px", boxSizing: "border-box", padding: "22px 24px", display: "flex", flexDirection: "column", overflow: "hidden" } as const;
const CAPTION = { padding: "0 12px", display: "flex", flexDirection: "column", gap: "8px" } as const;
const STEP = { fontSize: "11px", color: "#6B7079" } as const;
const HEADING = { margin: "0", fontSize: "22px", fontWeight: "600", letterSpacing: "-0.01em", color: "#111318" } as const;
const BODY = { fontSize: "15px", lineHeight: "1.55", color: "#4E545E" } as const;
const PILL = { height: "28px", padding: "0 11px", borderRadius: "999px", fontSize: "12px", display: "inline-flex", alignItems: "center", background: "#fff", border: "1px solid #DEDCD6", color: "#3F444D" } as const;
const PILL_ON = { ...PILL, background: "#E6ECFD", border: "1px solid #C9D6FB", color: "#1A44B0" } as const;
const GAP_ROW = { display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "8px", background: "#fff", fontSize: "13px", color: "#111318" } as const;
const DOT = (color: string) => ({ width: "8px", height: "8px", borderRadius: "50%", background: color, flex: "none" }) as const;

export function HowItWorks() {
  return (
    <section id="how" className="sec-pad" style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
      <div className="rv sec-head">
        <div className="sec-title">
          <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>How it works</div>
          <h2 className="serif h-section" style={{ margin: "0", lineHeight: "1.05", fontWeight: "400", letterSpacing: "-0.015em", color: "#111318" }}>Five steps from nervous to ready.</h2>
        </div>
        <p className="sec-lede" style={{ margin: "0", fontSize: "18px", lineHeight: "1.55", color: "#4E545E" }}>Everything your counterpart says traces back to what you gave it in step one.</p>
      </div>
      <div className="rv">
        <div className="mono steps" style={{ fontSize: "11px", color: "#6B7079" }}>
          {STEPS.map((step, i) => (
            <Fragment key={step}>
              {i > 0 && <span className="steps-line"></span>}
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#2459E0" }}></span>{step}</span>
            </Fragment>
          ))}
        </div>
      </div>
      <div className="rv how-grid">
        <div className="span-3" style={CARD}>
          <div style={{ ...PANEL, gap: "12px" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#111318" }}>What you&apos;re asking them to say yes to</span>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><span style={PILL}>A first meeting</span><span style={PILL_ON}>A partner meeting</span><span style={PILL}>A term sheet</span></div>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#111318", marginTop: "6px" }}>Questions you expect</span>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><span style={PILL_ON}>Traction</span><span style={PILL}>Market size</span><span style={PILL_ON}>Path to break-even</span><span style={PILL}>Competition</span></div>
          </div>
          <div style={CAPTION}>
            <span className="mono" style={STEP}>01 · Brief</span>
            <h3 style={HEADING}>Tell it what&apos;s at stake.</h3>
            <span style={BODY}>Upload your resume, deck or policy, pick what you&apos;re asking for, or just talk it through in a minute.</span>
          </div>
        </div>
        <div className="span-3" style={CARD}>
          <div style={{ ...PANEL, gap: "8px" }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#6B7079" }}><span>The gap map</span><span>2 open</span></div>
            <div style={GAP_ROW}><span style={DOT("#1F8A4C")}></span><span style={{ flex: "1" }}>Break-even in month 14</span><span className="mono" style={{ fontSize: "9px", color: "#6B7079" }}>Deck · slide 9</span></div>
            <div style={GAP_ROW}><span style={DOT("#1F8A4C")}></span><span style={{ flex: "1" }}>$49 per clinic seat, billed monthly</span><span className="mono" style={{ fontSize: "9px", color: "#6B7079" }}>Deck · slide 9</span></div>
            <div style={GAP_ROW}><span style={DOT("#D99A1E")}></span><span style={{ flex: "1" }}>What drives clinic growth after year 1</span><span className="mono" style={{ fontSize: "9px", color: "#6B7079" }}>Will ask</span></div>
            <div style={GAP_ROW}><span style={DOT("#D99A1E")}></span><span style={{ flex: "1" }}>The churn assumption behind month 14</span><span className="mono" style={{ fontSize: "9px", color: "#6B7079" }}>Will ask</span></div>
          </div>
          <div style={CAPTION}>
            <span className="mono" style={STEP}>02 · Pre-read</span>
            <h3 style={HEADING}>It reads everything first.</h3>
            <span style={BODY}>Your counterpart maps what your materials back up and what they leave open. The open parts become its questions.</span>
          </div>
        </div>
        <div className="span-2" style={CARD}>
          <div style={{ ...PANEL, justifyContent: "center", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}><PortraitCircle portrait={counterpart.portrait} size={52} loading="lazy" /><div style={{ display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ fontSize: "15px", fontWeight: "600", color: "#111318" }}>{counterpart.name}</span><span className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>{counterpart.role}</span></div></div>
            <span style={{ fontSize: "13px", lineHeight: "1.5", color: "#3F444D" }}>Comes for <b style={{ color: "#111318" }}>the path to break-even</b>: what has to be true, and what happens if it isn&apos;t.</span>
            <span className="serif" style={{ fontStyle: "italic", fontSize: "15px", lineHeight: "1.45", color: "#111318" }}>“I&apos;ve read your deck. Let&apos;s test the model behind it.”</span>
          </div>
          <div style={CAPTION}>
            <span className="mono" style={STEP}>03 · Counterpart</span>
            <h3 style={HEADING}>Meet who you&apos;re facing.</h3>
            <span style={BODY}>Their role, what they care about, and what they&apos;ll push on.</span>
          </div>
        </div>
        <div className="span-2" style={{ ...CARD, background: "#0D0F13", border: "1px solid #0D0F13" }}>
          <div style={{ borderRadius: "12px", height: "236px", position: "relative", overflow: "hidden", background: "#1E2127" }}>
            <PortraitMedia portrait={counterpart.portrait} alt={`${counterpart.name}, ${counterpart.role.toLowerCase()}, in a live session`} loading="lazy" playback={{ role: "how" }} />
            <div style={{ position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "60%", background: "linear-gradient(to top, rgba(10,11,14,.85), rgba(10,11,14,0))" }}></div>
            <span className="mono" style={{ position: "absolute", left: "14px", top: "12px", display: "flex", alignItems: "center", gap: "6px", fontSize: "9px", color: "#fff" }}><span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#E2614A" }}></span>Recording 01:12</span>
            {/* right: clear of the pause control */}
            <span style={{ position: "absolute", left: "16px", right: "56px", bottom: "14px", fontSize: "13px", lineHeight: "1.45", color: "#fff" }}>“Walk me through what gets you there.”</span>
            {counterpart.portrait.video && <VideoToggle placement="how" />}
          </div>
          <div style={CAPTION}>
            <span className="mono" style={{ ...STEP, color: "#8A919C" }}>04 · Room</span>
            <h3 style={{ ...HEADING, color: "#F3F4F6" }}>Face to face, live.</h3>
            <span style={{ ...BODY, color: "#A9AFB8" }}>A real conversation with captions, a transcript and notes as you go.</span>
          </div>
        </div>
        <div className="span-2" style={CARD}>
          <div style={{ ...PANEL, gap: "10px" }}>
            <div style={{ display: "flex", gap: "8px", fontSize: "13px", color: "#111318" }}><span style={{ color: "#1F8A4C" }}>✓</span><span>Clear unit economics per clinic</span></div>
            <div style={{ display: "flex", gap: "8px", fontSize: "13px", color: "#111318" }}><span style={{ color: "#C2412D" }}>✕</span><span>No churn sensitivity</span></div>
            <div style={{ height: "1px", background: "#E4E2DC", margin: "4px 0px" }}></div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "13px", color: "#111318" }}><span style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#2459E0", flex: "none" }}></span>Model churn at 2x</div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "13px", color: "#111318" }}><span style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#2459E0", flex: "none" }}></span>Bring retention by clinic size</div>
            <span style={{ fontSize: "12px", color: "#6B7079", marginTop: "auto" }}>{firstName} follows up on these next session.</span>
          </div>
          <div style={CAPTION}>
            <span className="mono" style={STEP}>05 · Debrief</span>
            <h3 style={HEADING}>Leave with a list.</h3>
            <span style={BODY}>What held, what didn&apos;t, and to-dos your counterpart follows up on next time.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
