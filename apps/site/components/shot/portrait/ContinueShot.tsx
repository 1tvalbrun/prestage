"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { forgetPlay, getPlayState, laneBesideCrossfade, playShot, SETTLE_MS, settleOn, subscribePlay } from "@/lib/play-shot";
import { isLight, sceneBackground, type Rgb } from "@/lib/scene-background";
import { storyProgress, trackProgress } from "@/lib/track-progress";
import { PlayIcon } from "./PlayIcon";

const IDLE_MS = 1000;
const SETTLE_AFTER_MS = 400; // of that: still for this long, a flick has run out
const SETTLED_WITHIN = 2; // px: iOS Safari can report the last frames of a scroll after its end
// In the desktop's percentages (shot.css): the hero has gone; the picker's cards are on screen.
const HERO_GONE = 0.0515;
const PICKER_REACHED = 0.9247;
const SOLID_ABOVE = 8; // px of solid fade above the button's 44px box (--solid in shot.css)
const TOUCHES = ["touchstart", "touchend", "touchcancel"] as const;

/** "Continue", offered to a visitor who started the story and stopped it (lib/play-shot.ts), once the
 *  page has been still, with no finger on it, for a moment. Come to rest between two lanes, the page
 *  first settles on the nearer one, within that moment. It leaves as soon as the page
 *  scrolls, and for good at the picker. It sits on a fade to the scene's background (.continue-fade in
 *  shot.css), over whatever is there. The page is still while it shows, so that colour, and whether the
 *  button is light or dark, is chosen once as it appears. */
export function ContinueShot() {
  const stopped = useSyncExternalStore(subscribePlay, getPlayState, () => "none") === "stopped";
  const [idle, setIdle] = useState(false);
  const [background, setBackground] = useState<Rgb>([255, 255, 255]); // kept while it fades out
  const shown = stopped && idle;
  const touching = useRef(false);
  const fade = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const place = useRef<HTMLDivElement>(null);
  // Before the button hides: focus waits just ahead of it, so the next Tab reaches it when it's back.
  const keepPlace = () => place.current?.focus({ preventScroll: true });

  // From the start, as the touch that stops the story begins before `stopped` is set.
  useEffect(() => {
    const onTouch = (event: TouchEvent) => {
      touching.current = event.touches.length > 0;
    };
    TOUCHES.forEach((type) => window.addEventListener(type, onTouch, { passive: true }));
    return () => TOUCHES.forEach((type) => window.removeEventListener(type, onTouch));
  }, []);

  useEffect(() => {
    const track = document.querySelector<HTMLElement>(".track");
    if (!stopped || !track) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let showing = false; // until the page scrolls: a touch doesn't choose the colour again
    let settling = false;
    let settledAt = NaN; // the window scroll it settled at
    const leaving = new AbortController();
    const show = () => {
      if (!button.current) return;
      setBackground(sceneBackground(track, button.current.getBoundingClientRect().top - SOLID_ABOVE));
      setIdle(true);
      showing = true;
    };
    const settle = async (lane: number) => {
      settling = true;
      const arrived = await settleOn(track, lane, leaving.signal);
      settling = false;
      if (leaving.signal.aborted) return;
      if (!arrived) return wait(); // the visitor took over
      settledAt = window.scrollY;
      timer = setTimeout(show, IDLE_MS - SETTLE_AFTER_MS - SETTLE_MS);
    };
    const wait = () => {
      clearTimeout(timer);
      if (showing || settling || touching.current) return; // lifting the finger starts the wait
      const progress = storyProgress(track);
      if (progress >= PICKER_REACHED) forgetPlay();
      else if (progress > HERO_GONE) {
        const lane = laneBesideCrossfade(trackProgress(track));
        timer = lane === null ? setTimeout(show, IDLE_MS) : setTimeout(settle, SETTLE_AFTER_MS, lane);
      }
    };
    const onScroll = () => {
      if (settling || Math.abs(window.scrollY - settledAt) <= SETTLED_WITHIN) return; // its own scrolling
      if (document.activeElement === button.current) keepPlace();
      setIdle(false);
      showing = false;
      wait();
    };
    wait();
    window.addEventListener("scroll", onScroll, { passive: true });
    TOUCHES.forEach((type) => window.addEventListener(type, wait, { passive: true }));
    return () => {
      leaving.abort();
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      TOUCHES.forEach((type) => window.removeEventListener(type, wait));
      setIdle(false);
    };
  }, [stopped]);
  useEffect(() => forgetPlay, []); // coming back to the page starts afresh

  // The controls the fade covers can't be tapped through it; keep the keyboard off them too.
  useEffect(() => {
    if (!shown || !fade.current) return;
    const { top } = fade.current.getBoundingClientRect();
    const covered = [...document.querySelectorAll<HTMLElement>(".shot-portrait :is(a, button):not(.continue-button)")].filter((control) => {
      const box = control.getBoundingClientRect();
      return box.bottom > top && box.top < window.innerHeight;
    });
    covered.forEach((control) => (control.inert = true));
    return () => covered.forEach((control) => (control.inert = false));
  }, [shown]);

  const onContinue = () => {
    keepPlace();
    void playShot();
  };

  return (
    <div className="continue-place" ref={place} tabIndex={-1}>
      <div className="shot-continue" inert={!shown} style={{ "--scene": background.join(" ") } as CSSProperties}>
        <div className="continue-fade" ref={fade}></div>
        <button type="button" className={`continue-button ${isLight(background) ? "is-black" : "is-white"}`} ref={button} onClick={onContinue}>
          <span className="continue-face"><PlayIcon />Continue</span>
        </button>
      </div>
    </div>
  );
}
