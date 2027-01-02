"use client";

import { createContext, use, useCallback, useState, type ReactNode } from "react";
import { CTA } from "@/lib/links";
import { LANES, type LaneId } from "@/lib/lanes";

// The room on show (shared by the picker, the closing portrait and the videos) and the room the
// visitor picked. Interview is on show until they pick one, but only a pick (a room card clicked
// or pressed) names a room on the CTAs and sends it to sign-up. In memory only: a reload starts over.
const DEFAULT_LANE: LaneId = 0;
// Also whether the picker's CTA is on screen, so the header's can step aside (NavCta.tsx).
type LaneState = { lane: LaneId; picked: LaneId | null; pick: (lane: LaneId) => void; pickerCtaInView: boolean; countPickerCta: (change: 1 | -1) => void };
const LaneContext = createContext<LaneState | null>(null);

export function LaneProvider({ children }: { children: ReactNode }) {
  const [picked, pick] = useState<LaneId | null>(null);
  // A count, as the reduced-motion stills each hold a picker (ReducedMotionFrames.tsx).
  const [pickerCtasInView, setPickerCtasInView] = useState(0);
  const countPickerCta = useCallback((change: 1 | -1) => setPickerCtasInView((count) => count + change), []);
  return <LaneContext value={{ lane: picked ?? DEFAULT_LANE, picked, pick, pickerCtaInView: pickerCtasInView > 0, countPickerCta }}>{children}</LaneContext>;
}

/** The lane state where there is a picker (the landing page), else null. */
export function useLaneIfAny() {
  return use(LaneContext);
}

export function useLane() {
  const value = use(LaneContext);
  if (!value) throw new Error("useLane must be used inside <LaneProvider>");
  return value;
}

/** Whether the shot has faded the element in: an observer also counts what is on screen but transparent. */
function isShown(element: Element) {
  for (let el: Element | null = element; el; el = el.parentElement) if (getComputedStyle(el).opacity === "0") return false;
  return true;
}

/** The picker's and the closing's CTA. "Start practicing" until the visitor picks a room; then
 *  "Start practicing for interviews", linking to sign-up with that room. The four room names share
 *  one grid cell, so the button is as wide as the longest and never moves between rooms; switching
 *  crossfades the name (the old one slides up and out, the new one fades in). The first pick opens
 *  the cell as its name fades in (.cta-rooms in globals.css). The names on screen are
 *  CSS-generated (data-label), so the link's text for crawlers and assistive tech is only the
 *  picked name, from the visually hidden copy. */
export function RoomCta({ inPicker = false }: { inPicker?: boolean }) {
  const { picked, countPickerCta } = useLane();
  // The picker's button reports whether it can be seen.
  const watch = useCallback((link: HTMLAnchorElement) => {
    let inView = false;
    const report = (next: boolean) => {
      if (next !== inView) countPickerCta(next ? 1 : -1);
      inView = next;
    };
    const observer = new IntersectionObserver((entries) => report(entries[entries.length - 1].isIntersecting && isShown(link)));
    // Scrolling fades the button without moving it in or out of view, which the observer doesn't
    // report. Observing again does, at the end of the frame, once ScrollFallback has seeked too.
    const check = () => {
      observer.unobserve(link);
      observer.observe(link);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      observer.disconnect();
      report(false);
    };
  }, [countPickerCta]);
  // Remember the room we're leaving, so its name can slide out upwards.
  const [names, setNames] = useState<{ current: LaneId | null; leaving: LaneId | null }>({ current: picked, leaving: null });
  if (names.current !== picked) setNames({ current: picked, leaving: names.current });
  return (
    <a href={CTA.url(picked ?? undefined)} className="btn-primary" ref={inPicker ? watch : undefined}>
      <span>
        {CTA.label}
        {CTA.namesRoom && (
          <>
            {/* The space only once a room is named: before that the button ends at "practicing". */}
            {picked !== null && " "}
            <span className="cta-rooms" data-open={picked !== null} aria-hidden="true">
              {LANES.map((l, i) => (
                <span key={l.slug} className="cta-room" data-state={i === picked ? "current" : i === names.leaving ? "leaving" : "idle"} data-label={`for ${l.ctaFor}`} />
              ))}
            </span>
            {picked !== null && <span className="visually-hidden">for {LANES[picked].ctaFor}</span>}
          </>
        )}
      </span>
    </a>
  );
}
