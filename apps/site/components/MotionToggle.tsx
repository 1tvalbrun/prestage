"use client";

import { useSyncExternalStore } from "react";
import { areVideosAvailable, isVideoPaused, setVideoPaused, subscribeVideoPause } from "@/lib/video-pause";

/** The footer's "Pause motion" / "Play motion": pauses or plays every counterpart video on the page
 *  (lib/video-pause.ts). Absent while videos aren't running (before they start, and with reduced
 *  motion, Save-Data or refused autoplay), when there is nothing to pause. */
export function MotionToggle() {
  const paused = useSyncExternalStore(subscribeVideoPause, isVideoPaused, () => false);
  const available = useSyncExternalStore(subscribeVideoPause, areVideosAvailable, () => false);
  if (!available) return null;
  return (
    <button type="button" className="motion-toggle" onClick={() => setVideoPaused(!paused)}>
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
