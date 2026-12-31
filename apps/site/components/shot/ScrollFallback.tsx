"use client";

import { useEffect } from "react";
import { trackProgress } from "@/lib/track-progress";

// Firefox (and any browser without scroll-driven animations) ignores animation-timeline,
// so the shot's CSS animations would run as plain 0s animations. There, shot.css pauses the
// same animations with 1s durations (.463636s for beats 1–3, which end at 46.3636% of the
// track) and this seeks them from the scroll position, so the keyframes and choreography
// are exactly the ones Chrome plays. It also drives the landing page header's fade (navIn, sections.css).
export function ScrollFallback() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
    const track = document.querySelector<HTMLElement>(".track");
    if (!track) return;
    const clamp = (n: number) => Math.min(1, Math.max(0, n));
    let frame = 0;

    const seek = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const progress = trackProgress(track);
      for (const animation of document.getAnimations()) {
        // only animations on the document timeline can be seeked in milliseconds
        if (!(animation instanceof CSSAnimation) || animation.timeline !== document.timeline) continue;
        const target = (animation.effect as KeyframeEffect | null)?.target;
        if (!target) continue;
        if (animation.animationName === "scrollCueNudge") continue; // plays on its own clock, not the scroll's
        if (animation.animationName === "navIn") {
          // entry calc(100% - from) → entry calc(100% - to): the block's top travelling from `from` to `to` below the viewport top
          const style = getComputedStyle(target);
          const from = parseFloat(style.getPropertyValue("--nav-fade-from"));
          const to = parseFloat(style.getPropertyValue("--nav-fade-to"));
          const top = (target.parentElement ?? target).getBoundingClientRect().top;
          animation.currentTime = clamp((from - top) / (from - to)) * 1000;
        } else if (animation.animationName === "rvUp") {
          // view() entry 0% → 45%
          const box = target.getBoundingClientRect();
          animation.currentTime = clamp((viewport - box.top) / Math.min(box.height, viewport) / 0.45) * 1000;
        } else if (track.contains(target)) {
          animation.currentTime = progress * 1000;
        }
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(seek);
    };

    seek();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return null;
}
