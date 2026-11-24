"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { LANES, type LaneId } from "@/lib/lanes";

// The selected room, shared by the picker, every "Request access for …" label and the
// closing portrait (and later the request-access flow).
const LaneContext = createContext<{ lane: LaneId; setLane: (lane: LaneId) => void } | null>(null);

export function LaneProvider({ children }: { children: ReactNode }) {
  const [lane, setLane] = useState<LaneId>(0);
  return <LaneContext value={{ lane, setLane }}>{children}</LaneContext>;
}

export function useLane() {
  const value = use(LaneContext);
  if (!value) throw new Error("useLane must be used inside <LaneProvider>");
  return value;
}

/** "Request access for interview practice". The four room names share one grid cell, so the button
 *  is always as wide as the longest and never moves; switching rooms crossfades the name (the old
 *  one slides up and out, the new one fades in; .cta-room in globals.css). Only the current name
 *  is exposed to assistive tech. */
export function CtaLabel() {
  const { lane } = useLane();
  // Remember the room we're leaving, so its name can slide out upwards.
  const [names, setNames] = useState<{ current: LaneId; leaving: LaneId | null }>({ current: lane, leaving: null });
  if (names.current !== lane) setNames({ current: lane, leaving: names.current });
  return (
    <>
      Request access{" "}
      <span className="cta-rooms">
        {LANES.map((l, i) => (
          <span key={l.title} className="cta-room" data-state={i === lane ? "current" : i === names.leaving ? "leaving" : "idle"} aria-hidden={i !== lane}>
            for {l.ctaFor}
          </span>
        ))}
      </span>
    </>
  );
}
