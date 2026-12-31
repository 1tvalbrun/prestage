import type { CSSProperties, ReactNode } from "react";
import { PortraitMedia } from "@/components/Portrait";
import { LANES, type Lane, type LaneId } from "@/lib/lanes";
import { HERO_PORTRAIT, type Portrait } from "@/lib/portraits";

// The hero face is already fetched at high priority (page.tsx preload, Room); the other faces in
// the shot aren't needed until the lanes, so they load at low priority.
const priorityFor = (portrait: Portrait) => (portrait === HERO_PORTRAIT ? undefined : "low");

// A 1440×900 lane screen drawn at scale(0.25) inside a picker card. The static cards show
// one lane; the live Audit card (.c4) stacks all four and swaps them with the .ln1–.ln4 /
// .li1–.li4 animations in shot.css.

const SCREEN: CSSProperties = { position: "absolute", left: "0px", top: "0px", width: "1440px", height: "900px", transformOrigin: "0px 0px", transform: "scale(0.25)", fontFamily: "var(--font-inter), system-ui, sans-serif" };
const FRAME: CSSProperties = { position: "absolute", left: "96px", top: "104px", width: "600px", height: "692px", borderRadius: "20px", overflow: "hidden", background: "#1E2127" };
const FILL: CSSProperties = { position: "absolute", inset: "0px" };
const SHADE: CSSProperties = { position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "40%", background: "linear-gradient(to top, rgba(10,11,14,.7), rgba(10,11,14,0))" };
const NAMEPLATE_BOX: CSSProperties = { position: "absolute", left: "28px", right: "28px", bottom: "28px", height: "30px" };
const COLUMN: CSSProperties = { position: "absolute", left: "760px", top: "104px", width: "584px", height: "640px" };
const TAB: CSSProperties = { paddingBottom: "6px", borderBottom: "2px solid transparent", color: "#5B6470" };
const TAB_ACTIVE: CSSProperties = { paddingBottom: "6px", borderBottom: "2px solid #FFFFFF", color: "#FFFFFF" };
const READ_BOX: CSSProperties = { position: "absolute", left: "0px", top: "56px", width: "560px", height: "20px" };
const QUESTION_BOX: CSSProperties = { position: "absolute", left: "0px", top: "88px", width: "560px", height: "170px" };
const DOC: CSSProperties = { position: "absolute", left: "0px", top: "276px", width: "560px", height: "352px", borderRadius: "14px", background: "#FFFFFF", overflow: "hidden", fontSize: "16px", lineHeight: "28px" };
const LINE_TOPS = [92, 128, 178, 228, 264, 300];

// In the live card every lane after the first starts hidden.
const hiddenUnlessFirst = (i: number): CSSProperties => (i === 0 ? {} : { opacity: "0" });

function Nameplate({ lane, className, style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", left: "0px", bottom: "0px", ...style, display: "flex", alignItems: "baseline", gap: "12px", whiteSpace: "nowrap" }}>
      <span style={{ fontSize: "20px", fontWeight: "600", color: "#fff" }}>{lane.counterpart.name}</span>
      <span className="mono" style={{ fontSize: "10px", color: "#C9CED6" }}>{lane.counterpart.role}</span>
    </div>
  );
}

function ReadLine({ lane, className = "mono", style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", left: "0px", top: "0px", ...style, fontSize: "11px", color: "#8A919C" }}>
      {lane.readLine}
    </div>
  );
}

function Question({ lane, className, style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", left: "0px", top: "0px", width: "560px", ...style, fontSize: "30px", lineHeight: "1.35", fontWeight: "500", color: "#fff" }}>
      “{lane.question}”
    </div>
  );
}

function DocText({ lane, className, style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", inset: "0px", ...style }}>
      <div style={{ position: "absolute", left: "24px", top: "22px", display: "flex", flexDirection: "column", gap: "4px" }}>
        <span className="mono" style={{ fontSize: "10px", lineHeight: "16px", color: "#6B7079" }}>{lane.doc.label}</span>
        <span style={{ fontSize: "15px", lineHeight: "20px", fontWeight: "600", color: "#111318" }}>{lane.doc.title}</span>
      </div>
      {lane.doc.lines.map((line, i) => (
        <div key={line} style={{ position: "absolute", left: "32px", right: "24px", top: `${LINE_TOPS[i]}px`, ...(i === 2 ? { color: "#111318", fontWeight: "600" } : { color: "#4E545E" }) }}>
          {line}
        </div>
      ))}
    </div>
  );
}

function DocCard({ children }: { children: ReactNode }) {
  return (
    <div style={DOC}>
      <div style={{ position: "absolute", left: "24px", right: "24px", top: "72px", height: "1px", background: "#E4E2DC" }}></div>
      <div style={{ position: "absolute", left: "20px", right: "20px", top: "172px", height: "40px", borderRadius: "6px", background: "#FCE7A8" }}></div>
      {children}
    </div>
  );
}

/** One lane, as drawn on the static Interview, Founder and Sales cards. */
export function LaneScreen({ index }: { index: LaneId }) {
  const lane = LANES[index];
  return (
    <div style={{ ...SCREEN, background: "#0D0F13" }}>
      <div style={FRAME}>
        <div className="lane-photo" style={FILL}><PortraitMedia portrait={lane.counterpart.portrait} fetchPriority={priorityFor(lane.counterpart.portrait)} playback={{ role: "picker", lane: index }} /></div>
        <div style={SHADE}></div>
        <div style={NAMEPLATE_BOX}><Nameplate lane={lane} /></div>
      </div>
      <div style={COLUMN}>
        <div className="mono" style={{ display: "flex", gap: "28px", fontSize: "12px" }}>
          {LANES.map((tab, i) => <span key={tab.title} style={i === index ? TAB_ACTIVE : TAB}>{tab.title}</span>)}
        </div>
        <div style={READ_BOX}><ReadLine lane={lane} /></div>
        <div style={QUESTION_BOX}><Question lane={lane} /></div>
        <DocCard><DocText lane={lane} /></DocCard>
      </div>
    </div>
  );
}

/** The live lane screen inside the Audit card: the avatar circle grows into .lframe, then the lanes cycle. */
export function LiveLaneScreen() {
  return (
    <div className="lstage" style={{ ...SCREEN, background: "transparent" }}>
      <div className="lframe" style={FRAME}>
        {LANES.map((lane, i) => (
          <div key={lane.title} className={`ln${i + 1} lane-photo`} style={{ ...FILL, ...hiddenUnlessFirst(i) }}>
            <PortraitMedia portrait={lane.counterpart.portrait} fetchPriority={priorityFor(lane.counterpart.portrait)} playback={{ role: "lane", lane: i as LaneId }} />
          </div>
        ))}
        <div className="ftag" style={{ ...SHADE, opacity: "0" }}></div>
        <div className="ftag" style={{ ...NAMEPLATE_BOX, opacity: "0" }}>
          {LANES.map((lane, i) => <Nameplate key={lane.title} lane={lane} className={`ln${i + 1}`} style={hiddenUnlessFirst(i)} />)}
        </div>
      </div>
      <div className="lane-col" style={{ ...COLUMN, opacity: "0" }}>
        <div className="mono" style={{ display: "flex", gap: "28px", fontSize: "12px" }}>
          {LANES.map((tab, i) => <span key={tab.title} className={`li${i + 1}`} style={TAB}>{tab.title}</span>)}
        </div>
        <div style={READ_BOX}>
          {LANES.map((lane, i) => <ReadLine key={lane.title} lane={lane} className={`ln${i + 1} mono`} style={hiddenUnlessFirst(i)} />)}
        </div>
        <div style={QUESTION_BOX}>
          {LANES.map((lane, i) => <Question key={lane.title} lane={lane} className={`ln${i + 1}`} style={hiddenUnlessFirst(i)} />)}
        </div>
        <DocCard>
          {LANES.map((lane, i) => <DocText key={lane.title} lane={lane} className={`ln${i + 1}`} style={hiddenUnlessFirst(i)} />)}
        </DocCard>
      </div>
    </div>
  );
}
