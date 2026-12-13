import { RoomCta } from "@/components/lane-context";
import { VideoToggle } from "@/components/VideoToggle";
import { LANES } from "@/lib/lanes";
import { RoomCard, RoomCardOverlay, type CardLayout } from "../RoomCard";
import { CANVAS, CARD_THUMB, px, withSpare } from "./geometry";
import { PortraitLaneScreen, PortraitLiveLaneScreen } from "./PortraitLaneScreen";

// Two columns of cards centred in the column, then the CTA and the disclosure side by side. A taller
// screen's spare height goes a fifth into each gap: above the copy, above each row of cards, above
// the CTA. shot.css copies the Audit card's place (column 1, row 1) into worldCamPortrait.
const GAP = { column: 22, row: 12, foot: 14 };
const CAPTION = { top: 30, lineHeight: 14, lines: 2 };
const CARD_HEIGHT = CARD_THUMB.height + CAPTION.top + CAPTION.lines * CAPTION.lineHeight;
const FIRST_COLUMN = (CANVAS.width - 2 * CARD_THUMB.width - GAP.column) / 2;
const COLUMNS = [FIRST_COLUMN, FIRST_COLUMN + CARD_THUMB.width + GAP.column];
const FIRST_ROW_TOP = 204; // below the copy
const ROWS = [{ top: FIRST_ROW_TOP, spare: 2 / 5 }, { top: FIRST_ROW_TOP + CARD_HEIGHT + GAP.row, spare: 3 / 5 }];
const FOOT = { top: ROWS[1].top + CARD_HEIGHT + GAP.foot, spare: 4 / 5 };

export const PORTRAIT_CARDS: CardLayout = {
  positions: {
    0: { left: px(COLUMNS[0]), top: withSpare(ROWS[0].top, ROWS[0].spare) },
    1: { left: px(COLUMNS[1]), top: withSpare(ROWS[0].top, ROWS[0].spare) },
    2: { left: px(COLUMNS[0]), top: withSpare(ROWS[1].top, ROWS[1].spare) },
    3: { left: px(COLUMNS[1]), top: withSpare(ROWS[1].top, ROWS[1].spare) },
  },
  size: { width: px(CARD_THUMB.width), height: px(CARD_HEIGHT) },
  title: { top: px(CARD_THUMB.height + 8), fontSize: "15px" },
  caption: { top: px(CARD_THUMB.height + CAPTION.top), width: px(CARD_THUMB.width), fontSize: "11.5px", lineHeight: px(CAPTION.lineHeight) },
};

const THUMB = { position: "absolute", left: "0px", top: "0px", width: px(CARD_THUMB.width), height: px(CARD_THUMB.height), overflow: "hidden", display: "block" } as const;

/** The portrait picker: the copy on top, the four cards in a 2×2 grid (the Audit card is the live
 *  lane screen), the CTA below. */
export function PortraitLanes({ inert }: { inert: boolean }) {
  return (
    <div className="lanes" inert={inert} style={{ position: "absolute", inset: "0px", opacity: "0" }}>
      <div className="world" data-shot-at="1" style={{ position: "absolute", left: "0px", top: "0px", width: "390px", height: "100%", transformOrigin: "0px 0px" }}>
        <div style={{ position: "absolute", left: "20px", top: withSpare(20, 1 / 5), width: "350px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <div className="mono" style={{ fontSize: "10px", color: "#6B7079" }}>Pick your room</div>
          <h2 className="serif" style={{ margin: "0", fontSize: "28px", lineHeight: "1.08", fontWeight: "400", letterSpacing: "-0.015em", textWrap: "balance", color: "#111318" }}>Interviews were just the first room.</h2>
          <p style={{ margin: "0", fontSize: "14.5px", lineHeight: "1.5", color: "#4E545E" }}>Pitch investors, win a buyer, face an auditor. Same room, grounded in your materials.</p>
          <span className="mono" style={{ fontSize: "11px", lineHeight: "1.4", color: "#6B7079" }}>27 counterparts across 9 roles. Never the same room twice.</span>
        </div>

        {/* Hidden until the pull-back, like the rest of the picker around the Audit card (pickerAround in shot.css). */}
        <div className="picker-foot" style={{ position: "absolute", left: "20px", top: withSpare(FOOT.top, FOOT.spare), width: "350px", display: "flex", alignItems: "center", gap: "14px" }}>
          <RoomCta />
          <span className="mono" style={{ fontSize: "11px", lineHeight: "1.35", color: "#6B7079" }}>Counterparts are AI-generated characters, not real people.</span>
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
