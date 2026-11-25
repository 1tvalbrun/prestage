"use client";

import type { ReactNode } from "react";
import { useLane } from "@/components/lane-context";
import { LANES, type LaneId } from "@/lib/lanes";

const POSITIONS: Record<LaneId, { left: string; top: string }> = {
  0: { left: "612px", top: "156px" },
  1: { left: "996px", top: "156px" },
  2: { left: "612px", top: "465px" },
  3: { left: "996px", top: "465px" },
};

/** A "Pick your room" card. `children` is the card's lane screen. The selected card lifts and its
 *  title turns blue; the others dim until hovered (.room-card in shot.css). */
export function RoomCard({ laneId, children }: { laneId: LaneId; children: ReactNode }) {
  const { lane, setLane } = useLane();
  const { title, cardCaption } = LANES[laneId];
  const selected = lane === laneId;
  return (
    <button
      type="button"
      className="room-card"
      aria-label={`${title} room`}
      aria-pressed={selected}
      onClick={() => setLane(laneId)}
      style={{ position: "absolute", ...POSITIONS[laneId], width: "360px", height: "290px", padding: "0px", border: "0px", background: "transparent", textAlign: "left", cursor: "pointer", font: "inherit", color: "inherit" }}
    >
      {children}
      <span className="room-card-title" style={{ position: "absolute", left: "0px", top: "240px", fontSize: "18px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>{title}<span className="room-card-dot" aria-hidden="true"></span></span>
      <span style={{ position: "absolute", left: "0px", top: "266px", fontSize: "13px", color: "#5B616B" }}>{cardCaption}</span>
    </button>
  );
}

/** Something drawn over a card but outside its button (a button can't hold another): the pause
 *  control. It is rendered after the camera's world, not inside it (see .room-overlay in shot.css),
 *  at the card's position once the camera has settled, and lifts with the card when it's selected. */
export function RoomCardOverlay({ laneId, children }: { laneId: LaneId; children: ReactNode }) {
  const { lane } = useLane();
  return (
    <div className="room-overlay" data-lifted={lane === laneId} style={{ position: "absolute", ...POSITIONS[laneId], width: "360px", height: "290px" }}>
      {children}
    </div>
  );
}
