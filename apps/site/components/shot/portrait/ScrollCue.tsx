"use client";

import { useEffect, useSyncExternalStore, type CSSProperties } from "react";
import { forgetPlay, getPlayState, subscribePlay } from "@/lib/play-shot";

/** "Scroll for more", below the picker once the story has played to its end (lib/play-shot.ts): the page
 *  goes on. A hint for the eye only, gone at the first scroll. Its fade and nudge are in shot.css. */
export function ScrollCue({ style }: { style: CSSProperties }) {
  const finished = useSyncExternalStore(subscribePlay, getPlayState, () => "none") === "finished";

  useEffect(() => {
    if (!finished) return;
    // The play's own last scroll event is still to come, so only a move from here counts.
    const settledAt = window.scrollY;
    const onScroll = () => {
      if (window.scrollY !== settledAt) forgetPlay();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [finished]);

  return (
    <div aria-hidden="true" style={style}>
      <div className={`scroll-cue mono ${finished ? "is-shown" : ""}`} style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "11px", lineHeight: "1", color: "#6B7079" }}>
        Scroll for more
        <svg width="11" height="11" viewBox="0 0 14 14"><path d="M7 1.5v10.5M2.5 7.5 7 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"></path></svg>
      </div>
    </div>
  );
}
