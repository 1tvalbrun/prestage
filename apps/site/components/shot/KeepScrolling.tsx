"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { forgetPlay, getPlayState, isKeptPlace, subscribePlay } from "@/lib/play-shot";
import { ContinueButton } from "./ContinueButton";

const SETTLED_MS = 1000;

/** "Keep scrolling", at the picker once the story has played to its end (lib/play-shot.ts): the page goes
 *  on, and this glides to its next section. Gone at the first scroll, until the story plays to the end again. */
export function KeepScrolling() {
  const finished = useSyncExternalStore(subscribePlay, getPlayState, () => "none") === "finished";
  const [settled, setSettled] = useState(false);
  const place = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!finished) return;
    const timer = setTimeout(() => setSettled(true), SETTLED_MS);
    // The play's own last scroll event is still to come, so only a move from here counts.
    const settledAt = window.scrollY;
    const onScroll = () => {
      if (window.scrollY === settledAt || isKeptPlace()) return;
      if (place.current?.contains(document.activeElement)) place.current.focus({ preventScroll: true });
      forgetPlay();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      setSettled(false);
    };
  }, [finished]);

  return <ContinueButton shown={finished && settled} label="Keep scrolling" icon={<DownArrow />} ink="black" glideTo="debrief" place={place} />;
}

function DownArrow() {
  return <svg className="keep-scrolling-arrow" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5v10.5M2.5 7.5 7 12l4.5-4.5" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"></path></svg>;
}
