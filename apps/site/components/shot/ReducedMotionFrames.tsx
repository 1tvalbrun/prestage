"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { ShotLayers, type InteractiveLayer } from "./ShotLayers";

// With prefers-reduced-motion, shot.css hides the scroll track and these show the shot's
// key moments as still frames instead. Each is the same canvas with its animations paused
// at that point of the track (shot.css, .rm-frame), so it matches the moving version exactly.
const FRAMES: { label: string; progress: number; interactive: InteractiveLayer }[] = [
  { label: "The question", progress: 0, interactive: "hero" },
  { label: "The room", progress: 0.204, interactive: "none" },
  { label: "What it reads", progress: 0.47, interactive: "brief" },
  { label: "A live room", progress: 0.63, interactive: "none" },
  { label: "Pick your room", progress: 1, interactive: "picker" },
];

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export function ReducedMotionFrames() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  if (!reduced) return null;
  return FRAMES.map((frame) => (
    <section key={frame.label} className="rm-frame" aria-label={frame.label} style={{ "--p": frame.progress } as CSSProperties}>
      <div className="shot-canvas">
        <ShotLayers interactive={frame.interactive} />
      </div>
    </section>
  ));
}
