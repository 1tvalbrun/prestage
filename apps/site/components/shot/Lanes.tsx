import { CtaLabel } from "@/components/lane-context";
import { VideoToggle } from "@/components/VideoToggle";
import { LANES } from "@/lib/lanes";
import { LiveLaneScreen, LaneScreen } from "./LaneScreen";
import { RoomCard, RoomCardOverlay } from "./RoomCard";

const CARD_SCREEN = { position: "absolute", left: "0px", top: "0px", width: "360px", height: "225px", overflow: "hidden", display: "block" } as const;

// The lane screen lives inside the Audit card; the camera pulls back onto "Pick your room".
export function Lanes({ inert }: { inert: boolean }) {
  return (
    <div className="lanes" inert={inert} style={{ position: "absolute", inset: "0px", opacity: "0" }}>
      <div className="world" data-shot-at="1" style={{ position: "absolute", left: "0px", top: "0px", width: "1440px", height: "900px", transformOrigin: "0px 0px" }}>
        <div style={{ position: "absolute", left: "84px", top: "236px", width: "440px", display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Pick your room</div>
          <h2 className="serif" style={{ margin: "0", fontSize: "52px", lineHeight: "1.05", fontWeight: "400", letterSpacing: "-0.015em", color: "#111318" }}>Interviews were just the first room.</h2>
          <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.55", color: "#4E545E" }}>Pitch investors, win a buyer, face an auditor. Same room, grounded in your materials.</p>
          <div style={{ display: "flex", marginTop: "12px" }}><a href="#" className="btn-primary"><span><CtaLabel /></span></a></div>
          <span className="mono" style={{ fontSize: "11px", color: "#6B7079" }}>Invite-only beta</span>
          {/* Added below the column's last line, so the headline, CTA and cards keep their positions. */}
          <span className="mono" style={{ marginTop: "-10px", fontSize: "11px", color: "#6B7079" }}>27 counterparts across 9 roles. Never the same room twice.</span>
        </div>

        {([0, 1, 2] as const).map((laneId) => (
          <RoomCard key={laneId} laneId={laneId}>
            <span className="room-thumb" style={{ ...CARD_SCREEN, borderRadius: "14px" }}>
              <LaneScreen index={laneId} />
            </span>
          </RoomCard>
        ))}
        <RoomCard laneId={3}>
          <span className="c4 room-thumb" style={{ ...CARD_SCREEN, borderRadius: "0px" }}>
            <LiveLaneScreen />
          </span>
        </RoomCard>
      </div>
      {([0, 1, 2] as const).filter((laneId) => LANES[laneId].counterpart.portrait.video).map((laneId) => (
        <RoomCardOverlay key={laneId} laneId={laneId}>
          <VideoToggle placement="picker" />
        </RoomCardOverlay>
      ))}
    </div>
  );
}
