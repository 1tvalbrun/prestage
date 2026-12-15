// The sharp zoom overlays (ZoomOverlays.tsx) cost frames and GPU memory, so they only show on
// viewports at least 1200px wide with at least 4GB of memory (or where the browser doesn't say).
// Decided once, in <head>, before the shot first paints, so they never appear or vanish mid-scroll.
// Without the attribute (or without JS) the shot plays as it did before the overlays.
const ZOOM_OVERLAYS_GATE = `{
  const memory = navigator.deviceMemory;
  if (matchMedia("(min-width: 1200px)").matches && (memory === undefined || memory >= 4)) document.documentElement.dataset.zoomOverlays = "";
}`;

// Arriving from another page at a section (/faq → /#how): the page is put at the section before it
// shows, then fades in (globals.css). Reduced motion: the browser's own instant jump, no fade.
const ARRIVAL = `if (location.hash.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const root = document.documentElement;
  root.dataset.arriving = "";
  addEventListener("DOMContentLoaded", () => {
    let target = null;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch {}
    if (target) target.scrollIntoView({ block: "start" });
    root.dataset.arrived = "";
    getComputedStyle(document.body).opacity; // settle the hidden state, so showing it transitions
    delete root.dataset.arriving;
  });
}`;

// Testing override for the shot's canvas: ?portrait=1 or ?portrait=0 (CanvasSwitch.tsx, shot.css).
const CANVAS_OVERRIDE = `{
  const forced = new URLSearchParams(location.search).get("portrait");
  if (forced === "1" || forced === "0") document.documentElement.dataset.canvas = forced === "1" ? "portrait" : "desktop";
}`;

/** The scripts the root layout puts in <head>, in order. next.config.ts hashes each one for the
 *  Content-Security-Policy, so every inline script we write must be in this list (JSON-LD isn't
 *  executed, so it needs no hash). */
export const INLINE_SCRIPTS = [ZOOM_OVERLAYS_GATE, ARRIVAL, CANVAS_OVERRIDE];
