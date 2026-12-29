"use client";

import { createContext, use, useCallback, useState, type ReactNode } from "react";
import { CTA } from "@/lib/links";
import { LANES, type LaneId } from "@/lib/lanes";

// The room on show (shared by the picker, the closing portrait and the videos) and the room the
// visitor picked. Interview is on show until they pick one, but only a pick (a room card clicked
// or pressed) names a room on the CTAs and sends it to sign-up. In memory only: a reload starts over.
const DEFAULT_LANE: LaneId = 0;
// Also whether the picker's CTA is on screen, so the header's can step aside (NavCta.tsx).
type LaneState = { lane: LaneId; picked: LaneId | null; pick: (lane: LaneId) => void; pickerCtaInView: boolean; setPickerCtaInView: (inView: boolean) => void };
const LaneContext = createContext<LaneState | null>(null);

export function LaneProvider({ children }: { children: ReactNode }) {
  const [picked, pick] = useState<LaneId | null>(null);
  const [pickerCtaInView, setPickerCtaInView] = useState(false);
  return <LaneContext value={{ lane: picked ?? DEFAULT_LANE, picked, pick, pickerCtaInView, setPickerCtaInView }}>{children}</LaneContext>;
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

/** The picker's and the closing's CTA. "Start practicing" until the visitor picks a room; then
 *  "Start practicing for interviews", linking to sign-up with that room. The four room names share
 *  one grid cell, so the button is as wide as the longest and never moves between rooms; switching
 *  crossfades the name (the old one slides up and out, the new one fades in). The first pick opens
 *  the cell as its name fades in (.cta-rooms in globals.css). The names on screen are
 *  CSS-generated (data-label), so the link's text for crawlers and assistive tech is only the
 *  picked name, from the visually hidden copy. */
export function RoomCta({ inPicker = false }: { inPicker?: boolean }) {
  const { picked, setPickerCtaInView } = useLane();
  // The picker's button reports whether it is on screen. The top 64px are the header, so a button
  // under it counts as out of view.
  const watch = useCallback((link: HTMLAnchorElement) => {
    const observer = new IntersectionObserver(([entry]) => setPickerCtaInView(entry.isIntersecting), { rootMargin: "-64px 0px 0px 0px" });
    observer.observe(link);
    return () => {
      observer.disconnect();
      setPickerCtaInView(false);
    };
  }, [setPickerCtaInView]);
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
