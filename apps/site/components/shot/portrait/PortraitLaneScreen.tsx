import type { CSSProperties, ReactNode } from "react";
import { PortraitMedia } from "@/components/Portrait";
import { LANES, type Lane, type LaneId } from "@/lib/lanes";
import { HERO_PORTRAIT, type Portrait } from "@/lib/portraits";
import { CANVAS, CARD_SCALE, LANE_FRAME, LANE_FRAME_SPARE, px, rectStyle, withSpare } from "./geometry";

// The portrait lane screen: a screen the size of the canvas with the portrait (LANE_FRAME, about 4:5)
// on top, then the tabs, the question and the document's first three lines, the third being the one
// it cites. A taller screen's spare height goes a third above the portrait, a third above the tabs
// and a third below the document. The camera shows the live one at 1:1 (worldCamPortrait in
// shot.css). A picker card draws it at CARD_SCALE, offset so the card shows just the portrait; the
// live Audit card stacks all four lanes and swaps them (.ln1–.ln4, .li1–.li4 in shot.css), like the
// desktop's LiveLaneScreen.

const priorityFor = (portrait: Portrait) => (portrait === HERO_PORTRAIT ? undefined : "low");

const SCREEN: CSSProperties = { position: "absolute", left: px(-LANE_FRAME.left * CARD_SCALE), top: `calc(${-LANE_FRAME.top * CARD_SCALE}px - var(--spare) * ${LANE_FRAME_SPARE * CARD_SCALE})`, width: px(CANVAS.width), height: withSpare(CANVAS.height, 1), transformOrigin: "0px 0px", transform: `scale(${CARD_SCALE})`, fontFamily: "var(--font-inter), system-ui, sans-serif" };
const FRAME: CSSProperties = { position: "absolute", ...rectStyle(LANE_FRAME), top: withSpare(LANE_FRAME.top, LANE_FRAME_SPARE), borderRadius: "18px", overflow: "hidden", background: "#1E2127" };
// The live frame has no background: it grows from the brief's avatar circle, over that circle, and a
// background would show as a dark ring in the rounded edge's anti-aliasing.
const LIVE_FRAME: CSSProperties = { ...FRAME, background: "none" };
const FILL: CSSProperties = { position: "absolute", inset: "0px" };
const SHADE: CSSProperties = { position: "absolute", left: "0px", right: "0px", bottom: "0px", height: "40%", background: "linear-gradient(to top, rgba(10,11,14,.7), rgba(10,11,14,0))" };
const NAMEPLATE_BOX: CSSProperties = { position: "absolute", left: "20px", right: "20px", bottom: "20px", height: "26px" };
const COLUMN: CSSProperties = { position: "absolute", left: px(LANE_FRAME.left), top: withSpare(LANE_FRAME.top + LANE_FRAME.height + 22, 2 / 3), width: px(LANE_FRAME.width), height: "274px" };
const TAB: CSSProperties = { paddingBottom: "6px", borderBottom: "2px solid transparent", color: "#5B6470" };
const TAB_ACTIVE: CSSProperties = { paddingBottom: "6px", borderBottom: "2px solid #FFFFFF", color: "#FFFFFF" };
const READ_BOX: CSSProperties = { position: "absolute", left: "0px", top: "28px", width: px(LANE_FRAME.width), height: "16px" };
const QUESTION_BOX: CSSProperties = { position: "absolute", left: "0px", top: "46px", width: px(LANE_FRAME.width), height: "78px" };
const DOC: CSSProperties = { position: "absolute", left: "0px", top: "132px", width: px(LANE_FRAME.width), height: "142px", borderRadius: "12px", background: "#FFFFFF", overflow: "hidden", fontSize: "12.5px", lineHeight: "22px" };
// Three of the document's six lines; the third is the one the question cites.
const LINE_TOPS = [62, 86, 114];

const hiddenUnlessFirst = (i: number): CSSProperties => (i === 0 ? {} : { opacity: "0" });

function Nameplate({ lane, className, style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", left: "0px", bottom: "0px", ...style, display: "flex", alignItems: "baseline", gap: "10px", whiteSpace: "nowrap" }}>
      <span style={{ fontSize: "17px", fontWeight: "600", color: "#fff" }}>{lane.counterpart.name}</span>
      <span className="mono" style={{ fontSize: "9px", color: "#C9CED6" }}>{lane.counterpart.role}</span>
    </div>
  );
}

function ReadLine({ lane, className = "mono", style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", left: "0px", top: "0px", ...style, fontSize: "10px", color: "#8A919C" }}>
      {lane.readLine}
    </div>
  );
}

function Question({ lane, className, style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", left: "0px", top: "0px", width: px(LANE_FRAME.width), ...style, fontSize: "19px", lineHeight: "1.35", fontWeight: "500", color: "#fff" }}>
      “{lane.question}”
    </div>
  );
}

function DocText({ lane, className, style }: { lane: Lane; className?: string; style?: CSSProperties }) {
  return (
    <div className={className} style={{ position: "absolute", inset: "0px", ...style }}>
      <div style={{ position: "absolute", left: "18px", top: "14px", display: "flex", flexDirection: "column", gap: "2px" }}>
        <span className="mono" style={{ fontSize: "9px", lineHeight: "14px", color: "#6B7079" }}>{lane.doc.label}</span>
        <span style={{ fontSize: "13px", lineHeight: "18px", fontWeight: "600", color: "#111318" }}>{lane.doc.title}</span>
      </div>
      {lane.doc.lines.slice(0, LINE_TOPS.length).map((line, i) => (
        <div key={line} style={{ position: "absolute", left: "24px", right: "16px", top: px(LINE_TOPS[i]), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", ...(i === 2 ? { color: "#111318", fontWeight: "600" } : { color: "#4E545E" }) }}>
          {line}
        </div>
      ))}
    </div>
  );
}

function DocCard({ children }: { children: ReactNode }) {
  return (
    <div style={DOC}>
      <div style={{ position: "absolute", left: "18px", right: "18px", top: "54px", height: "1px", background: "#E4E2DC" }}></div>
      <div style={{ position: "absolute", left: "12px", right: "12px", top: px(LINE_TOPS[2] - 3), height: "28px", borderRadius: "6px", background: "#FCE7A8" }}></div>
      {children}
    </div>
  );
}

/** One lane, as drawn on the static Interview, Founder and Sales cards. */
export function PortraitLaneScreen({ index }: { index: LaneId }) {
  const lane = LANES[index];
  return (
    <div style={SCREEN}>
      <div style={FRAME}>
        <div className="lane-photo" style={FILL}><PortraitMedia portrait={lane.counterpart.portrait} fetchPriority={priorityFor(lane.counterpart.portrait)} playback={{ role: "picker", lane: index }} /></div>
        <div className="card-tag" style={SHADE}></div>
        <div className="card-tag" style={NAMEPLATE_BOX}><Nameplate lane={lane} /></div>
      </div>
      <div style={COLUMN}>
        <div className="mono" style={{ display: "flex", gap: "22px", fontSize: "11px" }}>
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
export function PortraitLiveLaneScreen() {
  return (
    <div className="lstage" style={{ ...SCREEN, background: "transparent" }}>
      <div className="lframe" style={LIVE_FRAME}>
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
        <div className="mono" style={{ display: "flex", gap: "22px", fontSize: "11px" }}>
          {/* The active tab is a white copy laid over each grey tab and shown by opacity (ln1–ln4 in
              shot.css), so it changes in step with the lane, even while iOS Safari's main thread lags. */}
          {LANES.map((tab, i) => (
            <span key={tab.title} style={{ ...TAB, position: "relative" }}>
              {tab.title}
              <span className={`ln${i + 1}`} aria-hidden="true" style={{ ...TAB_ACTIVE, position: "absolute", left: "0px", top: "0px", right: "0px", ...hiddenUnlessFirst(i) }}>{tab.title}</span>
            </span>
          ))}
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
