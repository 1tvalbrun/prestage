"use client";

import { useSyncExternalStore } from "react";
import { areVideosAvailable, isVideoPaused, setVideoPaused, subscribeVideoPause } from "@/lib/video-pause";

/**
 * Pauses or plays every counterpart video at once (lib/video-pause.ts). Sits in the bottom-right
 * corner of a portrait; where and when it shows is in shot.css (.video-toggle-slot). Hidden while
 * videos aren't running: before they start, and with reduced motion, Save-Data or refused autoplay.
 * The label stays "Pause video" and aria-pressed carries the state, so the two never contradict.
 */
export function VideoToggle({ placement }: { placement: "room" | "picker" | "how" | "closing" }) {
  const paused = useSyncExternalStore(subscribeVideoPause, isVideoPaused, () => false);
  const available = useSyncExternalStore(subscribeVideoPause, areVideosAvailable, () => false);
  return (
    <span className={`video-toggle-slot slot-${placement}`} data-shot-at={placement === "room" ? "0" : undefined}>
      <button
        type="button"
        className="video-toggle"
        hidden={!available}
        aria-label="Pause video"
        aria-pressed={paused}
        onClick={(event) => {
          setVideoPaused(!paused);
          // A mouse or touch click (detail > 0; Enter and Space give 0) doesn't keep focus. Kept, the
          // next scroll key would make Chrome show the focus ring, and Space would toggle it again.
          if (event.detail > 0) event.currentTarget.blur();
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
          {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
        </svg>
      </button>
    </span>
  );
}
