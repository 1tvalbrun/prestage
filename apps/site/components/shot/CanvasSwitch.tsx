"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const wantsPortrait = () => new URLSearchParams(location.search).get("portrait") === "1";

/** The shot's canvas: the desktop's, or the portrait one (components/shot/portrait) with ?portrait=1
 *  where Shot passes it. For now that is a preview switch, made after hydration; the portrait canvas
 *  will become the default for portrait screens, decided before the first paint. */
export function CanvasSwitch({ portrait, children }: { portrait?: ReactNode; children: ReactNode }) {
  const showPortrait = useSyncExternalStore(subscribe, wantsPortrait, () => false) && !!portrait;
  return <div className={showPortrait ? "shot-canvas shot-portrait" : "shot-canvas"}>{showPortrait ? portrait : children}</div>;
}
