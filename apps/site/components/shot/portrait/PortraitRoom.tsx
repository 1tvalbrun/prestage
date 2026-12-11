import { PortraitMedia } from "@/components/Portrait";
import { VideoToggle } from "@/components/VideoToggle";
import { Wordmark } from "@/components/Wordmark";
import { INTERVIEW } from "@/lib/lanes";
import { CANVAS, HERO_FRAME, ROOM_FRAME, withSpare } from "./geometry";

/** The portrait room: Valeria's frame (hero card → full bleed → the room's video) with the session
 *  chrome stacked around it: the top bar, then the frame, then her last turn and the live notes, and
 *  the session's end at the bottom. A taller screen's spare height goes half above her turn, half
 *  above the end; the frame stays put, as the dive starts from its caption (shot.css). */
export function PortraitRoom({ inert }: { inert: boolean }) {
  const below = ROOM_FRAME.top + ROOM_FRAME.height + 14;
  return (
    <div className="room" inert={inert} style={{ position: "absolute", inset: "0px" }}>
      <div className="chrome" inert style={{ position: "absolute", inset: "0 calc(-1 * var(--bleed))", opacity: "0", transformOrigin: `50% ${withSpare(CANVAS.height / 2, 1 / 2)}`, background: "#0F1217" }}>
        <div style={{ position: "absolute", left: "0px", right: "0px", top: "0px", height: "52px", boxSizing: "border-box", padding: "0 calc(16px + var(--bleed))", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1E232B" }}>
          <Wordmark variant="dark" height={19} />
          <span style={{ height: "32px", padding: "0 12px", border: "1px solid #2A303A", borderRadius: "8px", display: "flex", alignItems: "center", color: "#D7DBE1", fontSize: "12px" }}>Leave room</span>
        </div>
        <div className="mono" style={{ position: "absolute", left: "calc(16px + var(--bleed))", top: "62px", fontSize: "10px", color: "#8A919C" }}>Session 1 · <span style={{ color: "#D7DBE1" }}>Product Analyst · Kestrel Apps</span></div>

        <div style={{ position: "absolute", left: "calc(16px + var(--bleed))", right: "calc(16px + var(--bleed))", top: withSpare(below, 1 / 2), display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="t3" style={{ opacity: "0", display: "flex", flexDirection: "column", gap: "6px" }}>
            <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#8A919C" }}><span>{INTERVIEW.counterpart.name} · {INTERVIEW.counterpart.role}</span><span>00:31</span></div>
            <div style={{ fontSize: "13px", lineHeight: "1.5", color: "#E6E8EC" }}>I see you increased retention by 30%. I&apos;m curious, how did you measure that?</div>
            <span className="cite mono" style={{ alignSelf: "flex-start", fontSize: "9px", padding: "4px 8px", borderRadius: "5px", border: "1px solid #2A303A", color: "#8A919C" }}>↳ Cites your resume · Experience, line 3</span>
          </div>
          <div style={{ height: "1px", background: "#1E232B" }}></div>
          <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: "9px", color: "#8A919C" }}><span>Live notes</span><span>2</span></div>
          <div className="n1" style={{ opacity: "0", display: "flex", gap: "8px", fontSize: "12px", lineHeight: "1.5", color: "#C9CED6" }}><span style={{ color: "#F2B84B", fontWeight: "600" }}>?</span><span>Expect follow-ups on the baseline and how the cohort was defined.</span></div>
          <div className="n2" style={{ opacity: "0", display: "flex", gap: "8px", fontSize: "12px", lineHeight: "1.5", color: "#C9CED6" }}><span style={{ color: "#F2B84B", fontWeight: "600" }}>?</span><span>Have the time window ready: the resume says 90-day retention.</span></div>
        </div>

        <div style={{ position: "absolute", left: "calc(16px + var(--bleed))", right: "calc(16px + var(--bleed))", top: withSpare(CANVAS.height - 60, 1), height: "44px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span className="reveal mono" style={{ opacity: "0", fontSize: "10px", color: "#C9CED6" }}>She&apos;s AI. <span style={{ color: "#8A919C" }}>The question is real.</span></span>
          <span style={{ height: "38px", padding: "0 14px", borderRadius: "8px", background: "#E2614A", color: "#fff", display: "flex", alignItems: "center", fontSize: "13px", fontWeight: "600" }}>End session →</span>
        </div>
      </div>

      {/* the face frame: hero card → full bleed → room video */}
      <div className="frame" style={{ position: "absolute", left: `calc(${HERO_FRAME.left}px - var(--grow) * .4)`, top: `calc(${HERO_FRAME.top}px + var(--gap) * 2)`, width: `calc(${HERO_FRAME.width}px + var(--grow) * .8)`, height: `calc(${HERO_FRAME.height}px + var(--grow))`, borderRadius: "20px", overflow: "hidden", background: "#2A2724" }}>
        <PortraitMedia portrait={INTERVIEW.counterpart.portrait} alt="An AI interviewer looking straight at the camera" fetchPriority="high" playback={{ role: "room" }} />
        <div style={{ position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "60%", background: "linear-gradient(to top, rgba(10,11,14,.82), rgba(10,11,14,0))" }}></div>

        {/* hero caption (wraps, card-sized); clear of the pause control in the corner */}
        <div className="hero-cap" style={{ position: "absolute", left: "20px", right: "56px", bottom: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <svg width="29" height="12" viewBox="0 0 34 14" aria-hidden="true"><rect x="0" y="5" width="3" height="4" rx="1.5" fill="#fff"></rect><rect x="6" y="2" width="3" height="10" rx="1.5" fill="#fff"></rect><rect x="12" y="0" width="3" height="14" rx="1.5" fill="#fff"></rect><rect x="18" y="3" width="3" height="8" rx="1.5" fill="#fff"></rect><rect x="24" y="5" width="3" height="4" rx="1.5" fill="#fff"></rect><rect x="30" y="6" width="3" height="2" rx="1" fill="#fff"></rect></svg>
          <div style={{ fontSize: "17px", lineHeight: "1.4", fontWeight: "500", color: "#fff" }}>“I see you increased retention by 30%. I&apos;m curious, how did you measure that?”</div>
        </div>

        {/* room overlays. The label comes before the caption: the 30% chip's white spread (cap-chip,
            raised above the caption's later lines) has to paint over everything near it for the dive. */}
        <div className="rec mono" style={{ opacity: "0", position: "absolute", left: "16px", top: "14px", display: "flex", alignItems: "center", gap: "8px", fontSize: "10px", color: "#fff" }}><span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#E2614A" }}></span>Recording 00:34</div>
        {/* The hero caption above already reads this question out; this copy is for the eye only. It sits
            at the frame's foot, clear of her earrings (her name and role are in her turn, below). */}
        <div className="room-cap" aria-hidden="true" style={{ opacity: "0", position: "absolute", left: "16px", top: `${ROOM_FRAME.height - 16 - 4 * 29}px`, fontSize: "21px", lineHeight: "29px", fontWeight: "500", color: "#fff", whiteSpace: "nowrap", fontKerning: "none", fontFeatureSettings: "'kern' 0, 'calt' 0", textShadow: "0 1px 12px rgba(0,0,0,.35)" }}>
          <div>I see you increased</div>
          <div>retention by <span className="cap-chip" style={{ position: "relative", zIndex: "1", display: "inline-block", width: "3em", textAlign: "center", fontWeight: "600", borderRadius: "6px", textShadow: "none" }}>30%</span>.</div>
          <div>I&apos;m curious, how did</div>
          <div>you measure that?</div>
        </div>
        {INTERVIEW.counterpart.portrait.video && <VideoToggle placement="room" />}
      </div>
    </div>
  );
}
