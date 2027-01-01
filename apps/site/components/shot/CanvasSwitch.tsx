"use client";

import { type ReactNode, useLayoutEffect, useSyncExternalStore } from "react";
import { keepPlace } from "@/lib/play-shot";

/** Screens that get the portrait canvas: portrait viewports, and touch screens too short for the
 *  desktop's (phones held sideways). The same query is in shot.css, which picks the canvas before
 *  the first paint. */
const PORTRAIT_SCREENS = "(orientation: portrait), (hover: none) and (pointer: coarse) and (max-height: 600px)";

type Canvas = "portrait" | "desktop";

// ?portrait=1 or ?portrait=0 forces a canvas, for testing; the <head> script (lib/inline-scripts.ts)
// sets it on <html> as data-canvas, so shot.css applies it before the first paint too.
const forced = (): Canvas | undefined => {
  const value = document.documentElement.dataset.canvas;
  return value === "portrait" || value === "desktop" ? value : undefined;
};

const chosen = (): Canvas => forced() ?? (matchMedia(PORTRAIT_SCREENS).matches ? "portrait" : "desktop");

const subscribe = (onChange: () => void) => {
  const query = matchMedia(PORTRAIT_SCREENS);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** The shot's canvas: the desktop's, or the portrait one (components/shot/portrait). The server
 *  can't know the screen, so the HTML holds both and shot.css shows the one that fits; once
 *  hydrated, only that one stays mounted (and the other comes back if the screen turns). */
export function CanvasSwitch({ portrait, children }: { portrait: ReactNode; children: ReactNode }) {
  const canvas = useSyncExternalStore<Canvas | "both">(subscribe, chosen, () => "both");
  useLayoutEffect(keepPlace, [canvas]);
  return (
    <>
      {canvas !== "portrait" && <div className="shot-canvas">{children}</div>}
      {canvas !== "desktop" && <div className="shot-canvas shot-portrait">{portrait}</div>}
    </>
  );
}
