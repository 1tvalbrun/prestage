"use client";

import { useEffect } from "react";
import { glideTo, type Veil } from "@/lib/glide";
import { isPortrait, toTrack } from "@/lib/track-progress";

/**
 * In-page section links (#how, #trust, from the nav, the hero, the brief and the footer, and #top
 * from the sticky header's logo) glide to their section instead of jumping (lib/glide.ts), add a
 * history entry, and move focus to the section's heading. Back and forward glide the same way. A
 * trip across the shot hides its jump in a short fade of the page content (the shot and the
 * sections; the sticky header stays). Reduced motion: instant.
 * Arriving from another page is handled before the page shows (ARRIVAL in layout.tsx); here it
 * only moves focus.
 * A button with data-glide-to ("Keep scrolling", KeepScrolling.tsx) glides the same way, with no
 * history entry: it is a scroll, not a link.
 */
export function SectionNavigation() {
  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const track = document.querySelector<HTMLElement>(".track");
    // The scroll range where the shot moves (none when reduced motion hides it). It starts where the
    // hero starts to change (3% of beats 1–3 = 1.39% of the track, shot.css), so a trip back to the
    // top glides only over the still hero.
    const shotRange = () => {
      if (!track || !track.offsetHeight) return undefined;
      const top = track.getBoundingClientRect().top + window.scrollY;
      const length = track.offsetHeight - window.innerHeight;
      return { from: top + toTrack(0.0139, isPortrait(track)) * length, to: top + length };
    };
    const sectionFor = (hash: string) => (hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null);
    const topOf = (section: HTMLElement) => section.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(section).scrollMarginTop);
    const focusHeading = (section: HTMLElement) => {
      // Reduced motion hides the shot, and a hidden heading can't take focus.
      const heading = [...section.querySelectorAll<HTMLElement>("h1, h2, h3")].find((h) => h.getClientRects().length > 0) ?? section;
      if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    };
    // Fades the content out (120ms, ease-in) and back (250ms, ease-out) around a jump. Web
    // Animations, so the jump waits until the fade has actually finished; ScrollFallback only
    // seeks the shot's CSS animations, so it leaves these alone.
    const content = () => [...document.querySelectorAll<HTMLElement>(".track, .after-shot > :not(.site-nav)")];
    let fades: Animation[] = [];
    const veil: Veil = {
      hide: () => {
        fades.forEach((fade) => fade.cancel());
        fades = content().map((el) => el.animate({ opacity: [1, 0] }, { duration: 120, easing: "ease-in", fill: "forwards" }));
        return Promise.all(fades.map((fade) => fade.finished)).then(() => {}, () => {});
      },
      show: () => {
        const from = content().map((el) => +getComputedStyle(el).opacity);
        fades.forEach((fade) => fade.cancel());
        fades = content().map((el, i) => el.animate({ opacity: [from[i], 1] }, { duration: 250, easing: "ease-out" }));
      },
    };
    let trip: AbortController | undefined; // a newer trip stops one still gliding
    const go = async (top: number, section?: HTMLElement) => {
      trip?.abort();
      trip = new AbortController();
      if (reducedMotion.matches) window.scrollTo({ top, behavior: "instant" });
      else if (!(await glideTo(top, { avoid: shotRange(), veil, signal: trip.signal }))) return;
      if (section) focusHeading(section);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      const button = target?.closest<HTMLElement>("button[data-glide-to]");
      const next = button && document.getElementById(button.dataset.glideTo!);
      if (next) return void go(topOf(next), next);
      const link = target?.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target) return;
      const url = new URL(link.href);
      const section = url.origin === location.origin && url.pathname === location.pathname ? sectionFor(url.hash) : null;
      if (!section) return;
      event.preventDefault();
      // Back and forward glide too: neither entry lets the browser restore its scroll position, and
      // the one we leave remembers where it was.
      history.scrollRestoration = "manual";
      history.replaceState({ ...history.state, scrollY: window.scrollY }, "");
      history.pushState(null, "", url.hash); // Next's wrapper adds its router state
      history.scrollRestoration = "manual";
      void go(topOf(section), section);
    };
    const onPopState = (event: PopStateEvent) => {
      const section = sectionFor(location.hash);
      if (section) void go(topOf(section), section);
      else if (typeof event.state?.scrollY === "number") void go(event.state.scrollY);
    };

    // Arrived from another page at a section: it is already in place, so only move focus.
    const arrivedAt = sectionFor(location.hash);
    if (arrivedAt) focusHeading(arrivedAt);

    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    return () => {
      trip?.abort();
      fades.forEach((fade) => fade.cancel());
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return null;
}
