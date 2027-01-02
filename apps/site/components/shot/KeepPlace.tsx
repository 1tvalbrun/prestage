"use client";

import { useEffect } from "react";
import { forgetPlay, keepPlaceOnResize } from "@/lib/play-shot";

/** After a play, resizing the window leaves the story where it is. Here, not in a canvas, as a resize can
 *  swap the canvases. Leaving the page forgets the play: coming back starts afresh. */
export function KeepPlace() {
  useEffect(() => {
    const track = document.querySelector<HTMLElement>(".track");
    if (!track) return;
    const release = keepPlaceOnResize(track);
    return () => {
      release();
      forgetPlay();
    };
  }, []);

  return null;
}
