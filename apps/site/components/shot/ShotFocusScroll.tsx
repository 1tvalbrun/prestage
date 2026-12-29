"use client";

import { useEffect } from "react";

// The shot's controls (hero links, the brief's CTAs, the picker) are only on screen at one
// moment of the scroll. When keyboard focus lands on one, scroll the window to the moment
// its layer is visible (data-shot-at, as a fraction of the track's contain range).
export function ShotFocusScroll() {
  useEffect(() => {
    const track = document.querySelector<HTMLElement>(".track");
    if (!track) return;
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Element;
      const layer = target.closest<HTMLElement>("[data-shot-at]");
      if (!layer || !target.matches(":focus-visible")) return;
      const progress = Number(layer.dataset.shotAt);
      // After the browser's own scroll-into-view for the focus has run.
      requestAnimationFrame(() => {
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: trackTop + progress * (track.offsetHeight - window.innerHeight), behavior: "instant" });
      });
    };
    track.addEventListener("focusin", onFocusIn);
    return () => track.removeEventListener("focusin", onFocusIn);
  }, []);

  return null;
}
