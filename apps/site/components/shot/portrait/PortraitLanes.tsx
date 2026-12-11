import { RoomCta } from "@/components/lane-context";
import { VideoToggle } from "@/components/VideoToggle";
import { LANES } from "@/lib/lanes";
import { RoomCard, RoomCardOverlay, type CardLayout } from "../RoomCard";
import { CARD_THUMB, px } from "./geometry";
import { PortraitLaneScreen, PortraitLiveLaneScreen } from "./PortraitLaneScreen";

const GRID = { left: 20, top: 180, columnGap: 16, rowGap: 14 };
const CARD_HEIGHT = 272;
const column = (i: number) => px(GRID.left + i * (CARD_THUMB.width + GRID.columnGap));
const row = (i: number) => px(GRID.top + i * (CARD_HEIGHT + GRID.rowGap));

export const PORTRAIT_CARDS: CardLayout = {
  positions: {
    0: { left: column(0), top: row(0) },
    1: { left: column(1), top: row(0) },
    2: { left: column(0), top: row(1) },
    3: { left: column(1), top: row(1) },
  },
  size: { width: px(CARD_THUMB.width), height: px(CARD_HEIGHT) },
  title: { top: px(CARD_THUMB.height + 11), fontSize: "15px" },
  caption: { top: px(CARD_THUMB.height + 33), width: px(CARD_THUMB.width), fontSize: "11.5px", lineHeight: "15px" },
};

const THUMB = { position: "absolute", left: "0px", top: "0px", width: px(CARD_THUMB.width), height: px(CARD_THUMB.height), overflow: "hidden", display: "block" } as const;
const FOOT_TOP = GRID.top + 2 * CARD_HEIGHT + GRID.rowGap + 16;

/** The portrait picker: the copy on top, the four cards in a 2×2 grid (the Audit card is the live
 *  lane screen), the CTA below. */
export function PortraitLanes({ inert }: { inert: boolean }) {
  return (
    <div className="lanes" inert={inert} style={{ position: "absolute", inset: "0px", opacity: "0" }}>
      <div className="world" data-shot-at="1" style={{ position: "absolute", left: "0px", top: "0px", width: "390px", height: "844px", transformOrigin: "0px 0px" }}>
        <div style={{ position: "absolute", left: "20px", top: "26px", width: "350px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>Pick your room</div>
          <h2 className="serif" style={{ margin: "0", fontSize: "28px", lineHeight: "1.08", fontWeight: "400", letterSpacing: "-0.015em", textWrap: "balance", color: "#111318" }}>Interviews were just the first room.</h2>
          <p style={{ margin: "0", fontSize: "14.5px", lineHeight: "1.5", color: "#4E545E" }}>Pitch investors, win a buyer, face an auditor. Same room, grounded in your materials.</p>
        </div>

        {/* Inside the live lane screen's area while the lanes play: drawn before the cards so the Audit card
            covers it, and hidden while that card's lane screen is still transparent (the circle growing). */}
        <div className="picker-foot" style={{ position: "absolute", left: "20px", top: px(FOOT_TOP), width: "350px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px" }}>
          <RoomCta />
          <span className="mono" style={{ fontSize: "9px", letterSpacing: ".06em", color: "#6B7079", whiteSpace: "nowrap" }}>Counterparts are AI-generated characters, not real people.</span>
        </div>

        {([0, 1, 2] as const).map((laneId) => (
          <RoomCard key={laneId} laneId={laneId} layout={PORTRAIT_CARDS}>
            <span className="room-thumb" style={{ ...THUMB, borderRadius: "14px" }}>
              <PortraitLaneScreen index={laneId} />
            </span>
          </RoomCard>
        ))}
        <RoomCard laneId={3} layout={PORTRAIT_CARDS}>
          {/* Above its own title and caption, which lie inside the lane screen while it fills the canvas. */}
          <span className="c4 room-thumb" style={{ ...THUMB, zIndex: "1", borderRadius: "0px" }}>
            <PortraitLiveLaneScreen />
          </span>
        </RoomCard>

      </div>
      {([0, 1, 2, 3] as const).filter((laneId) => LANES[laneId].counterpart.portrait.video).map((laneId) => (
        <RoomCardOverlay key={laneId} laneId={laneId} layout={PORTRAIT_CARDS}>
          <VideoToggle placement="picker" />
        </RoomCardOverlay>
      ))}
    </div>
  );
}
