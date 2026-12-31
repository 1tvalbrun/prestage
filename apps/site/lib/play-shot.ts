// The shot playing itself on the portrait canvas ("See how it works", PlayShot.tsx), and how the last play
// ended: ContinueShot.tsx and ScrollCue.tsx read it with useSyncExternalStore.
import { playStops, type Stop } from "@/lib/glide";
import { toPortraitTrack, trackProgress } from "@/lib/track-progress";

const LANE_MS = 5500; // each lane at rest, not counting the moves in and out
const LANE_MOVE_MS = 600;
const MIN_LANE_MS = 1500; // what "Continue" gives a lane that was nearly over
// The dive starts and ends softly by itself (shot.css), so its trip is nearly even.
const DIVE_CURVE = [0.4, 0.2, 0.6, 0.8] as const;
// The first 3.21s of an eased 4.6s trip to 62.5%: where the interview lane has come to rest.
const ZOOM_CURVE = [0.735, 0, 0.6215, 0.7041] as const;

// Where the shot holds for reading: each is where a beat's text has all arrived and nothing has started
// to leave, in the desktop's percentages (shot.css). About 40s in all, ending on the settled picker. A
// lane is at rest from `at` to `until`, so its hold scrolls through that: only the progress bar moves.
const STOPS: Stop[] = [
  { at: 0.203, travelMs: 2600, holdMs: 1800 }, // the room, its question and notes, just before the dive
  { at: 0.324545, travelMs: 2500, holdMs: 0, curve: DIVE_CURVE }, // through the 30% to the resume
  { at: 0.46, travelMs: 1500, holdMs: 2400 }, // the brief
  { at: 0.6, until: 0.6545, travelMs: 3213, holdMs: LANE_MS, curve: ZOOM_CURVE }, // the zoom, then the interview lane
  { at: 0.6682, until: 0.7273, travelMs: LANE_MOVE_MS, holdMs: LANE_MS }, // founder
  { at: 0.7409, until: 0.8, travelMs: LANE_MOVE_MS, holdMs: LANE_MS }, // sales
  { at: 0.8136, until: 0.865, travelMs: LANE_MOVE_MS, holdMs: LANE_MS }, // audit
  { at: 1, travelMs: 2000, holdMs: 0 }, // the picker
].map((stop) => ({ ...stop, at: toPortraitTrack(stop.at), until: stop.until && toPortraitTrack(stop.until) }));

const AT_STOP = 0.002; // this close to a stop counts as there
const AT_LANE = 0.0002; // the same for a lane's ends (a scroll position is rounded to a pixel)
const MIN_TRAVEL_MS = 400;

/** The window scroll that puts the track at a progress. */
const scrollTopOf = (track: HTMLElement) => (at: number) => track.getBoundingClientRect().top + window.scrollY + at * (track.offsetHeight - window.innerHeight);

/** The stops still ahead of `from`. From within a lane's hold, the first is the rest of that hold;
 *  otherwise the trip to the first takes its share of that stop's time. */
function stopsAfter(from: number): Stop[] {
  const next = STOPS.findIndex(({ at, until }) => (until ? until + AT_LANE > from : at > from + AT_STOP));
  if (next < 0) return [];
  const [first, ...rest] = STOPS.slice(next);
  const { at, until, travelMs, holdMs } = first;
  if (until && from > at - AT_LANE) {
    const left = (holdMs * (until - from)) / (until - at);
    return [{ at: from, until: Math.max(from, until), travelMs: 0, holdMs: Math.min(holdMs, Math.max(MIN_LANE_MS, left)) }, ...rest];
  }
  const before = STOPS[next - 1];
  const start = before ? (before.until ?? before.at) : 0;
  return [{ ...first, travelMs: Math.max(MIN_TRAVEL_MS, (travelMs * (at - from)) / (at - start)) }, ...rest];
}

/** From within the crossfade between two lanes, where the nearer one is at rest; elsewhere null. */
export function laneBesideCrossfade(progress: number) {
  const next = STOPS.findIndex(({ at }) => at > progress);
  const from = STOPS[next - 1]?.until;
  const to = STOPS[next];
  if (!from || !to.until || progress <= from) return null; // at rest, or in a zoom or the pull-back
  return progress - from < to.at - progress ? from - AT_LANE : to.at + AT_LANE;
}

export const SETTLE_MS = 300;

/** Eases to there. Resolves false if any input, or `signal`, stopped it. */
export const settleOn = (track: HTMLElement, at: number, signal: AbortSignal) =>
  playStops(trackProgress(track), [{ at, travelMs: SETTLE_MS, holdMs: 0 }], { topOf: scrollTopOf(track), signal });

/** The last play: stopped before the picker ("Continue" is offered), or played to its end there. */
type PlayState = "none" | "stopped" | "finished";
let playState: PlayState = "none";
const listeners = new Set<() => void>();

export function subscribePlay(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getPlayState = () => playState;

function setPlayState(next: PlayState) {
  if (playState === next) return;
  playState = next;
  listeners.forEach((listener) => listener());
}

/** The visitor scrolled to the picker or on from it, or left the page. */
export const forgetPlay = () => setPlayState("none");

/** The tap that stops the story does only that: its click must not also pick the room card under it.
 *  Links and other buttons keep theirs. Over at the next input, or if the tap turns into a scroll. */
function ignoreCardClick() {
  const over = new AbortController();
  const options = { capture: true, signal: over.signal };
  const onClick = (event: MouseEvent) => {
    over.abort();
    if (event.target instanceof Element && event.target.closest(".room-card")) event.stopPropagation();
  };
  window.addEventListener("click", onClick, options);
  (["pointerdown", "pointercancel", "keydown"] as const).forEach((type) => window.addEventListener(type, () => over.abort(), options));
}

/** Plays the shot from where it is to the picker, until any touch, wheel or key. */
export async function playShot() {
  const track = document.querySelector<HTMLElement>(".track");
  if (!track) return;
  setPlayState("none");
  // Back and forward scroll the page themselves (SectionNavigation.tsx) or leave it.
  const leaving = new AbortController();
  const stop = () => leaving.abort();
  window.addEventListener("popstate", stop);
  // Tab stops the story like any key, and only that: moving focus as well could scroll the page.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Tab") event.preventDefault();
  };
  window.addEventListener("keydown", onKeyDown);
  const from = trackProgress(track);
  const stops = stopsAfter(from);
  const arrived = stops.length === 0 || (await playStops(from, stops, { topOf: scrollTopOf(track), signal: leaving.signal }));
  window.removeEventListener("popstate", stop);
  window.removeEventListener("keydown", onKeyDown);
  if (!arrived) {
    ignoreCardClick();
    return setPlayState("stopped");
  }
  setPlayState("finished");
  // The button is long gone, so keyboard and screen reader users carry on from the picker.
  const heading = track.querySelector<HTMLElement>(".shot-portrait .world h2");
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
