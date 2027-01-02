// Eased window scrolling. No library: an ease-in-out curve, and any input hands the page back.
// glideTo is in-page navigation (SectionNavigation.tsx): a duration that grows with distance, and, for
// trips across the shot, a jump hidden in a fade. playStops plays the shot itself (play-shot.ts).

const MIN_MS = 500;
const MAX_MS = 1100;
type Curve = readonly [x1: number, y1: number, x2: number, y2: number];
const EASE: Curve = [0.65, 0, 0.35, 1]; // cubic-bezier(0.65, 0, 0.35, 1)

// The cubic-bezier timing function: progress for a fraction of the duration (x → y).
function ease(x: number, [x1, y1, x2, y2]: Curve = EASE) {
  const at = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid, x1, x2) < x) lo = mid;
    else hi = mid;
  }
  return at((lo + hi) / 2, y1, y2);
}

/** Calls `stop` on any wheel, touch, key or pointer input; the returned function stops listening. */
function onInput(stop: (event: Event) => void) {
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  inputs.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  return () => inputs.forEach((type) => window.removeEventListener(type, stop));
}

/** Hides the page content around a jump: `hide` resolves once it's hidden; `show` brings it back. */
export type Veil = { hide: () => Promise<void>; show: () => void };

/**
 * Eases the window to `top`. A trip that doesn't cross `avoid` (the scroll range where the shot
 * plays) eases the whole way. One that does would fast-forward the shot, so it hides the content
 * behind `veil`, jumps to one viewport short of the target (never inside `avoid` when the target
 * lies beyond it), and eases the rest while the content comes back. Any wheel, touch, key or
 * pointer input, or `signal` aborting (a newer trip), stops the trip, brings the content back and
 * hands the page over. Resolves true if it arrived.
 */
export function glideTo(top: number, { avoid, veil, signal }: { avoid?: { from: number; to: number }; veil: Veil; signal: AbortSignal }): Promise<boolean> {
  const from = window.scrollY;
  // From the very end of it, give or take the rounding of scroll positions, a trip onwards crosses nothing.
  const crossesAvoid = !!avoid && Math.min(from, top) < avoid.to - 1 && Math.max(from, top) > avoid.from;
  return new Promise((resolve) => {
    let frame = 0;
    let done = false;
    const finish = (arrived: boolean) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      stopListening();
      signal.removeEventListener("abort", interrupt);
      if (!arrived && crossesAvoid) veil.show();
      resolve(arrived);
    };
    const interrupt = () => finish(false);
    const stopListening = onInput(interrupt);
    signal.addEventListener("abort", interrupt);

    const easeFrom = (start: number) => {
      const distance = top - start;
      const viewport = window.innerHeight;
      const duration = Math.min(MAX_MS, MIN_MS + (Math.abs(distance) / (3 * viewport)) * (MAX_MS - MIN_MS));
      const t0 = performance.now();
      const step = (now: number) => {
        if (done) return;
        const progress = Math.min(1, (now - t0) / duration);
        window.scrollTo({ top: start + distance * ease(progress), behavior: "instant" });
        if (progress < 1) frame = requestAnimationFrame(step);
        else finish(true);
      };
      frame = requestAnimationFrame(step);
    };

    if (!crossesAvoid) return easeFrom(from);
    void veil.hide().then(() => {
      if (done) return;
      const viewport = window.innerHeight;
      const direction = Math.sign(top - from);
      let start = top - direction * viewport;
      if (direction > 0 && top >= avoid.to) start = Math.max(start, avoid.to);
      if (direction < 0 && top <= avoid.from) start = Math.min(start, avoid.from);
      window.scrollTo({ top: start, behavior: "instant" });
      veil.show();
      easeFrom(start);
    });
  });
}

/** A place to scroll to, the time taken to get there (eased by `curve`), and how long to stay. With
 *  `until`, the stay creeps on to there at an even pace, over scroll that moves nothing but the progress bar.
 *  With `path`, `curve` eases along that instead of the scroll itself. */
export type Stop = { at: number; travelMs: number; holdMs: number; until?: number; curve?: Curve; path?: Path };

/** Where a trip is after each of a number of equal steps, for one whose scroll doesn't move the picture
 *  evenly: rising, and ending at the stop. */
export type Path = readonly number[];

/** The place a share (0 to 1) of the way along `path`, on a smooth curve (Catmull-Rom) through its steps. */
function placeAlong(path: Path, share: number) {
  const step = Math.min(path.length - 2, Math.floor(share * (path.length - 1)));
  const t = share * (path.length - 1) - step;
  const from = path[step];
  const to = path[step + 1];
  const slopeFrom = (to - (path[step - 1] ?? from)) / 2;
  const slopeTo = ((path[step + 2] ?? to) - from) / 2;
  return from + (to - from) * t * t * (3 - 2 * t) + slopeFrom * t * (1 - t) ** 2 - slopeTo * t * t * (1 - t);
}

/** The share of `path` that is behind a place on it. */
export function shareAlong(path: Path, place: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (placeAlong(path, mid) < place) lo = mid;
    else hi = mid;
  }
  return lo;
}

const MAX_FRAME_MS = 500;
const SCROLLED_AWAY = 2; // px: more than rounding
const RECENT_FRAMES = 10;
const MODIFIERS = ["Shift", "Alt", "Control", "Meta"];

export type PlayOptions = {
  /** Turns a stop's `at` into a scroll position. Asked on every frame, so a resize on the way doesn't shift the stops. */
  topOf: (at: number) => number;
  signal: AbortSignal;
  /** Something else scrolled the page: dragging the scrollbar, which not every browser reports as input. */
  onScrolledAway?: () => void;
  /** Coming back to the tab carries on from the very same frame, not up to MAX_FRAME_MS further on. */
  resumeExactly?: boolean;
};

/**
 * Eases the window through `stops`, holding at each. Any input, or `signal` aborting, stops it where
 * it is. Resolves true if it reached the last stop.
 */
export function playStops(from: number, stops: Stop[], { topOf, signal, onScrolledAway, resumeExactly }: PlayOptions): Promise<boolean> {
  return new Promise((resolve) => {
    let frame = 0;
    let leg = 0;
    let elapsed = 0; // within the leg
    let last = performance.now();
    // Where the last frames left the page. Several, as Safari scrolls in another process: scrollY can still
    // be a frame behind.
    const recent: number[] = [];
    const finish = (arrived: boolean) => {
      cancelAnimationFrame(frame);
      stopListening();
      document.removeEventListener("visibilitychange", restartClock);
      signal.removeEventListener("abort", interrupt);
      resolve(arrived);
    };
    const interrupt = () => finish(false);
    // A modifier waits for its key: stopped at the Shift of Shift+Tab, the Tab would go on to move focus.
    // A repeat is the key that started this, still held.
    const stopListening = onInput((event) => {
      if (!(event instanceof KeyboardEvent && (event.repeat || MODIFIERS.includes(event.key)))) interrupt();
    });
    signal.addEventListener("abort", interrupt);
    const restartClock = () => {
      last = performance.now();
    };
    if (resumeExactly) document.addEventListener("visibilitychange", restartClock);

    const step = (now: number) => {
      if (recent.length > 0 && recent.every((top) => Math.abs(window.scrollY - top) > SCROLLED_AWAY)) onScrolledAway?.();
      if (signal.aborted) return;
      // Capped, so coming back to a tab left in the background resumes instead of leaping ahead.
      elapsed += Math.min(MAX_FRAME_MS, Math.max(0, now - last));
      last = now;
      while (leg < stops.length - 1 && elapsed >= stops[leg].travelMs + stops[leg].holdMs) {
        elapsed -= stops[leg].travelMs + stops[leg].holdMs;
        leg++;
      }
      const { at, travelMs, holdMs, until = at, curve, path } = stops[leg];
      const start = leg === 0 ? from : (stops[leg - 1].until ?? stops[leg - 1].at);
      const travelled = (eased: number) => {
        if (!path) return start + (at - start) * eased;
        const behind = shareAlong(path, start);
        return placeAlong(path, behind + (1 - behind) * eased);
      };
      const position = elapsed < travelMs ? travelled(ease(elapsed / travelMs, curve)) : at + (until - at) * Math.min(1, (elapsed - travelMs) / (holdMs || 1));
      window.scrollTo({ top: topOf(position), behavior: "instant" });
      if (recent.push(window.scrollY) > RECENT_FRAMES) recent.shift();
      if (leg === stops.length - 1 && elapsed >= travelMs + holdMs) finish(true);
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  });
}
