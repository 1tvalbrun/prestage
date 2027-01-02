// The shot playing itself ("See how it works", PlayShot.tsx), and how the last play ended:
// ContinueShot.tsx and KeepScrolling.tsx read it with useSyncExternalStore.
import { playStops, shareAlong, type PlayOptions, type Stop } from "@/lib/glide";
import { fromTrack, isPortrait, storyProgress, toTrack, trackProgress } from "@/lib/track-progress";

const LANE_MS = 5500; // each lane at rest, not counting the moves in and out
const LANE_MOVE_MS = 600;
const MIN_LANE_MS = 1500; // what "Continue" gives a lane that was nearly over

/** How long the desktop's move from the hero to the room is seen to take. The one number to change for its pace. */
const HERO_TO_ROOM_VISIBLE_MS = 2600;

// What differs between the canvases. The portrait one gives the two zooms more scroll (track-progress.ts)
// and its own keyframes; the desktop's room and brief hold more to read, so they stay longer.
const PORTRAIT_PACE = {
  leadIn: [],
  toRoomMs: 2600,
  toRoomCurve: undefined,
  toRoomPath: undefined,
  roomMs: 1800,
  briefMs: 2400,
  // The dive starts and ends softly by itself (shot.css), so its trip is nearly even.
  diveCurve: [0.4, 0.2, 0.6, 0.8],
  // The first 3.21s of an eased 4.6s trip to 62.5%: where the interview lane has come to rest.
  zoomMs: 3213,
  zoomCurve: [0.735, 0, 0.6215, 0.7041],
} as const;
// On the desktop, her photo grows to fill the screen and shrinks into the room in two short bursts of scroll
// (frameMove in shot.css). Each step of this path changes the picture about as much as the next: the photo's
// edges, the page going dark, the panels and their text. Worked out from screenshots of every 0.2%.
const DESKTOP_TO_ROOM = [
  0.0135, 0.0182, 0.0232, 0.0274, 0.031, 0.034, 0.0364, 0.0383, 0.04, 0.0414, 0.0428, 0.0441, 0.0454, 0.0468, 0.0483, 0.05, 0.052,
  0.0544, 0.0576, 0.0635, 0.088, 0.0951, 0.0996, 0.103, 0.1061, 0.1092, 0.113, 0.1179, 0.1257, 0.1391, 0.1555, 0.1718, 0.203,
];
const VISIBLE_SHARE = 0.887; // of that trip's time: its softest first and last moments don't show
// The desktop's zooms speed up to their middle and slow down after it, much faster than they scroll. These
// curves even that out: the picture grows at a near steady rate, with a soft start and end.
const DESKTOP_PACE = {
  // Up to where the hero starts to change, in the same short time whatever the pace of the move.
  leadIn: [{ at: DESKTOP_TO_ROOM[0], travelMs: 200, holdMs: 0 }],
  toRoomMs: HERO_TO_ROOM_VISIBLE_MS / VISIBLE_SHARE,
  toRoomCurve: [0.3, 0.06, 0.7, 1],
  toRoomPath: DESKTOP_TO_ROOM,
  roomMs: 3200,
  briefMs: 3400,
  diveCurve: [0.4, 0.3, 0.6, 0.7],
  zoomMs: 3400,
  zoomCurve: [0.8, 1, 0.7, 0.6],
} as const;

// Where the shot holds for reading: each is where a beat's text has all arrived and nothing has started
// to leave, in the desktop's percentages (shot.css). 40 to 45s in all, ending on the settled picker. A
// lane is at rest from `at` to `until`, so its hold scrolls through that: only the progress bar moves.
function stopsOn(portrait: boolean): Stop[] {
  const { leadIn, toRoomMs, toRoomCurve, toRoomPath, roomMs, briefMs, diveCurve, zoomMs, zoomCurve } = portrait ? PORTRAIT_PACE : DESKTOP_PACE;
  const stops: Stop[] = [
    ...leadIn,
    { at: 0.203, travelMs: toRoomMs, holdMs: roomMs, curve: toRoomCurve, path: toRoomPath }, // the room, its question and notes, just before the dive
    { at: 0.324545, travelMs: 2500, holdMs: 0, curve: diveCurve }, // through the 30% to the resume
    { at: 0.46, travelMs: 1500, holdMs: briefMs }, // the brief
    { at: 0.6, until: 0.6545, travelMs: zoomMs, holdMs: LANE_MS, curve: zoomCurve }, // the zoom, then the interview lane
    { at: 0.6682, until: 0.7273, travelMs: LANE_MOVE_MS, holdMs: LANE_MS }, // founder
    { at: 0.7409, until: 0.8, travelMs: LANE_MOVE_MS, holdMs: LANE_MS }, // sales
    { at: 0.8136, until: 0.865, travelMs: LANE_MOVE_MS, holdMs: LANE_MS }, // audit
    { at: 1, travelMs: 2000, holdMs: 0 }, // the picker
  ];
  return stops.map((stop) => ({ ...stop, at: toTrack(stop.at, portrait), until: stop.until && toTrack(stop.until, portrait) }));
}

const AT_STOP = 0.002; // this close to a stop counts as there
const AT_LANE = 0.0002; // the same for a lane's ends (a scroll position is rounded to a pixel)
const MIN_TRAVEL_MS = 400;

/** The window scroll that puts the track at a progress. If the canvas changes on the way (a turned tablet,
 *  a resized window), at the same moment of the story on the other one's track. */
function scrollTopOf(track: HTMLElement) {
  const portrait = isPortrait(track);
  return (at: number) => {
    const place = isPortrait(track) === portrait ? at : toTrack(fromTrack(at, portrait), !portrait);
    return track.getBoundingClientRect().top + window.scrollY + place * (track.offsetHeight - window.innerHeight);
  };
}

/** The canvas's stops still ahead of `from`. From within a lane's hold, the first is the rest of that hold;
 *  otherwise the trip to the first takes its share of that stop's time. */
function stopsAfter(from: number, portrait: boolean): Stop[] {
  const stops = stopsOn(portrait);
  const next = stops.findIndex(({ at, until }) => (until ? until + AT_LANE > from : at > from + AT_STOP));
  if (next < 0) return [];
  const [first, ...rest] = stops.slice(next);
  const { at, until, travelMs, holdMs, path } = first;
  if (until && from > at - AT_LANE) {
    const left = (holdMs * (until - from)) / (until - at);
    return [{ at: from, until: Math.max(from, until), travelMs: 0, holdMs: Math.min(holdMs, Math.max(MIN_LANE_MS, left)) }, ...rest];
  }
  const before = stops[next - 1];
  const start = before ? (before.until ?? before.at) : 0;
  const ahead = path ? 1 - shareAlong(path, from) : (at - from) / (at - start);
  return [{ ...first, travelMs: Math.max(Math.min(MIN_TRAVEL_MS, travelMs), travelMs * ahead) }, ...rest];
}

/** From within the crossfade between two lanes, where the nearer one is at rest; elsewhere null. */
export function laneBesideCrossfade(track: HTMLElement) {
  const progress = trackProgress(track);
  const stops = stopsOn(isPortrait(track));
  const next = stops.findIndex(({ at }) => at > progress);
  const from = stops[next - 1]?.until;
  const to = stops[next];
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

let keptAt = NaN;
let keep: (() => void) | undefined;
/** For the canvases' swap (CanvasSwitch.tsx): what mounts with the new one must already find the right place. */
export const keepPlace = () => keep?.();

/** Whether the page is where the last resize put it (keepPlaceOnResize): that scroll wasn't the visitor's. */
export const isKeptPlace = () => Math.abs(window.scrollY - keptAt) <= 1;

/** Resizing the window changes how far into the story the same scroll position is. After a play, puts the
 *  page back to the moment it was showing. Not between two sizes of the portrait canvas: there it is the
 *  browser's bars that come and go, as the visitor scrolls. Returns the cleanup. */
export function keepPlaceOnResize(track: HTMLElement) {
  let story = storyProgress(track);
  let keptStory = story;
  let portrait = isPortrait(track);
  let frame = 0;
  const onScroll = () => {
    if (!frame) story = isKeptPlace() ? keptStory : storyProgress(track);
  };
  keep = () => {
    const wasPortrait = portrait;
    portrait = isPortrait(track);
    if (playState === "none" || (portrait && wasPortrait)) return onScroll();
    window.scrollTo({ top: scrollTopOf(track)(toTrack(story, portrait)), behavior: "instant" });
    keptAt = window.scrollY;
    keptStory = story;
  };
  // In the next frame, once the canvas that fits is the one mounted.
  const onResize = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      keepPlace();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  return () => {
    keep = undefined;
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
  };
}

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

const WHEEL_GAP_MS = 150; // longer than this between two wheel events, and the second is a new push
const MIN_WHEEL_GAP_MS = 8;

/** A trackpad goes on sending wheel events after the fingers have left it. Those already coming as the
 *  story starts are kept from stopping it, for as long as they follow on and don't speed up again, which
 *  takes fingers. Returns whether they are still coming: not every browser lets them be kept from scrolling. */
function ignoreLeftoverMomentum(signal: AbortSignal) {
  let last = performance.now();
  let slowest = Infinity;
  let pushed = false;
  const onWheel = (event: WheelEvent) => {
    const gap = event.timeStamp - last;
    const speed = Math.abs(event.deltaY) / Math.max(gap, MIN_WHEEL_GAP_MS);
    pushed ||= gap > WHEEL_GAP_MS || speed > 2 * slowest + 0.5;
    if (pushed) return;
    last = event.timeStamp;
    slowest = Math.min(slowest, speed);
    event.stopImmediatePropagation(); // before playStops hears it
    if (event.cancelable) event.preventDefault();
  };
  window.addEventListener("wheel", onWheel, { capture: true, passive: false, signal });
  return () => slowest < Infinity && !pushed && performance.now() - last < WHEEL_GAP_MS;
}

/** Plays the shot from where it is to the picker, until any touch, wheel or key, or the scrollbar is dragged. */
export async function playShot() {
  const track = document.querySelector<HTMLElement>(".track");
  if (!track) return;
  setPlayState("none");
  const portrait = isPortrait(track);
  // Back and forward scroll the page themselves (SectionNavigation.tsx) or leave it.
  const leaving = new AbortController();
  const stop = () => leaving.abort();
  window.addEventListener("popstate", stop);
  // Tab stops the story like any key, and only that: moving focus as well could scroll the page. And the
  // Enter that started it, still held, must not press the button again.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Tab" || event.repeat) event.preventDefault();
  };
  window.addEventListener("keydown", onKeyDown);
  const played = new AbortController();
  const options: PlayOptions = { topOf: scrollTopOf(track), signal: leaving.signal };
  if (!portrait) {
    const isMomentum = ignoreLeftoverMomentum(played.signal);
    options.onScrolledAway = () => isMomentum() || stop();
    options.resumeExactly = true;
    // A mouse or keyboard leaves focus on the button that started this, where the Space or Enter that stops
    // the story would start it again.
    track.querySelector<HTMLElement>(".continue-place")?.focus({ preventScroll: true });
  }
  const from = trackProgress(track);
  const stops = stopsAfter(from, portrait);
  const arrived = stops.length === 0 || (await playStops(from, stops, options));
  played.abort();
  window.removeEventListener("popstate", stop);
  window.removeEventListener("keydown", onKeyDown);
  if (!arrived) {
    ignoreCardClick();
    return setPlayState("stopped");
  }
  setPlayState("finished");
  // The button is long gone, so keyboard and screen reader users carry on from the picker.
  const heading = track.querySelector<HTMLElement>(".world h2");
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
