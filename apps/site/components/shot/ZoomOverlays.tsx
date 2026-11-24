import { RESUME_LEVELS, ROOM_LEVEL } from "@/lib/zoom-overlays";
import { ResumeLines } from "./EScene";
import { ROOM_CAP_STYLE, RoomCaptionLines } from "./Room";

// The resume's transform origin and where the paper is actually drawn (Chrome snaps the reference's
// 610.52px to 611; the overlays match what's drawn, so the hand-off to the real paper is seamless).
const O = { x: 728.02, y: 649 };
const PAPER = { x: 611, y: 251 };

/**
 * Sharp copies of the resume for its zoom-out after the 30% swap. Chrome rasterizes a layer whose
 * transform animates on the compositor once, at one scale, so the real resume (scaled 21.41 → 1)
 * is a stretched bitmap. Each level here is the same resume laid out at a larger size with CSS
 * zoom, so it is rasterized sharp at 1:1 and only ever shrinks. Its own animation (shot.css,
 * generated) follows the resume's path exactly through its band of scales, then hands off to the
 * next level, and the last one to the real resume. Each is clipped to what is on screen during
 * its band, which keeps its texture small. They sit outside .escene so they don't inherit its
 * compositor animation. Only shown where the gate in layout.tsx allows (shot.css).
 */
export function ZoomOverlays() {
  return (
    <div className="zoom-overlays" aria-hidden="true" inert style={{ position: "absolute", inset: "0px", pointerEvents: "none" }}>
      {/* The room's caption for the last stretch of the dive, so the "30%" on both sides of the swap is sharp. */}
      <div className="zoom-room" style={{ position: "absolute", inset: "0px", opacity: "0", transformOrigin: `${O.x}px ${O.y}px` }}>
        <div style={{ position: "absolute", zoom: ROOM_LEVEL.zoom, left: `${O.x / ROOM_LEVEL.zoom + ROOM_LEVEL.region.x - O.x}px`, top: `${O.y / ROOM_LEVEL.zoom + ROOM_LEVEL.region.y - O.y}px`, width: `${ROOM_LEVEL.region.w}px`, height: `${ROOM_LEVEL.region.h}px`, overflow: "clip" }}>
          <div className="room-cap" style={{ ...ROOM_CAP_STYLE, left: `${ROOM_LEVEL.cap.x - ROOM_LEVEL.region.x}px`, top: `${ROOM_LEVEL.cap.y - ROOM_LEVEL.region.y}px` }}>
            <RoomCaptionLines />
          </div>
        </div>
      </div>
      {/* coarsest first, so finer levels paint on top */}
      {RESUME_LEVELS.map((level, i) => ({ level, n: i + 1 })).reverse().map(({ level: { zoom, region }, n }) => (
        <div key={n} className={`zoom-res-${n}`} style={{ position: "absolute", inset: "0px", opacity: "0", transformOrigin: `${O.x}px ${O.y}px` }}>
          <div style={{ position: "absolute", zoom, left: `${O.x / zoom + region.x - O.x}px`, top: `${O.y / zoom + region.y - O.y}px`, width: `${region.w}px`, height: `${region.h}px`, overflow: "clip" }}>
            <div style={{ position: "absolute", left: `${PAPER.x - region.x}px`, top: `${PAPER.y - region.y}px`, width: "820px", height: "1000px", background: "#FFFFFF", borderRadius: "6px", fontSize: "17px", lineHeight: "28px", color: "#2A2E35" }}>
              <ResumeLines />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
