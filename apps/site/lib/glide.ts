// Eased window scrolling for in-page navigation (SectionNavigation.tsx). No library: an ease-in-out
// curve, a duration that grows with distance, and, for trips across the shot, a jump hidden in a fade.

const MIN_MS = 500;
const MAX_MS = 1100;
const EASE = [0.65, 0, 0.35, 1] as const; // cubic-bezier(0.65, 0, 0.35, 1)

// The cubic-bezier timing function: progress for a fraction of the duration (x → y).
function ease(x: number) {
  const [x1, y1, x2, y2] = EASE;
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
  const crossesAvoid = !!avoid && Math.min(from, top) < avoid.to && Math.max(from, top) > avoid.from;
  return new Promise((resolve) => {
    let frame = 0;
    let done = false;
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    const finish = (arrived: boolean) => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      inputs.forEach((type) => window.removeEventListener(type, interrupt));
      signal.removeEventListener("abort", interrupt);
      if (!arrived && crossesAvoid) veil.show();
      resolve(arrived);
    };
    const interrupt = () => finish(false);
    inputs.forEach((type) => window.addEventListener(type, interrupt, { passive: true }));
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
