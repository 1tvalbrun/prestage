"use client";

import type { CSSProperties, ReactNode } from "react";
import { useLane } from "@/components/lane-context";
import { LANES, type LaneId } from "@/lib/lanes";

/** Where the four cards sit in the camera's world (the desktop and portrait canvases differ), their
 *  size, and their title and caption. */
export type CardLayout = {
  positions: Record<LaneId, { left: string; top: string }>;
  size: { width: string; height: string };
  title: CSSProperties;
  caption: CSSProperties;
};

export const DESKTOP_CARDS: CardLayout = {
  positions: {
    0: { left: "612px", top: "156px" },
    1: { left: "996px", top: "156px" },
    2: { left: "612px", top: "465px" },
    3: { left: "996px", top: "465px" },
  },
  size: { width: "360px", height: "290px" },
  title: { top: "240px", fontSize: "18px" },
  caption: { top: "266px", fontSize: "13px" },
};

/** A "Pick your room" card. `children` is the card's lane screen. The selected card lifts and its
 *  title turns blue; the others dim until hovered (.room-card in shot.css). */
export function RoomCard({ laneId, layout = DESKTOP_CARDS, children }: { laneId: LaneId; layout?: CardLayout; children: ReactNode }) {
  const { lane, pick } = useLane();
  const { title, cardCaption } = LANES[laneId];
  const selected = lane === laneId;
  return (
    <button
      type="button"
      className="room-card"
      aria-label={`${title} room`}
      aria-pressed={selected}
      onClick={() => pick(laneId)}
      style={{ position: "absolute", ...layout.positions[laneId], ...layout.size, padding: "0px", border: "0px", background: "transparent", textAlign: "left", cursor: "pointer", font: "inherit", color: "inherit" }}
    >
      {children}
      <span className="room-card-title" style={{ position: "absolute", left: "0px", ...layout.title, fontWeight: "600", display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>{title}<span className="room-card-dot" aria-hidden="true"></span></span>
      <span style={{ position: "absolute", left: "0px", ...layout.caption, color: "#5B616B" }}>{cardCaption}</span>
    </button>
  );
}

/** Something drawn over a card but outside its button (a button can't hold another): the pause
 *  control. It is rendered after the camera's world, not inside it (see .room-overlay in shot.css),
 *  at the card's position once the camera has settled, and lifts with the card when it's selected. */
export function RoomCardOverlay({ laneId, layout = DESKTOP_CARDS, children }: { laneId: LaneId; layout?: CardLayout; children: ReactNode }) {
  const { lane } = useLane();
  return (
    <div className="room-overlay" data-lifted={lane === laneId} style={{ position: "absolute", ...layout.positions[laneId], ...layout.size }}>
      {children}
    </div>
  );
}
