"use client";

import type { CSSProperties } from "react";
import { playShot } from "@/lib/play-shot";
import { PlayIcon } from "./PlayIcon";

/** "See how it works" on the portrait canvas: scrolls through the shot by itself, until any touch,
 *  wheel or key. (With reduced motion the track is hidden, and the still hero shown instead has the
 *  desktop's link to #how.) */
export function PlayShot({ style }: { style: CSSProperties }) {
  return (
    <button type="button" className="btn-ghost" onClick={playShot} style={{ ...style, boxSizing: "content-box", margin: "0", fontFamily: "inherit", cursor: "pointer" }}>
      <PlayIcon />
      See how it works
    </button>
  );
}
