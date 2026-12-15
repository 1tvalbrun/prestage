// One pause state for every counterpart video, kept for the session, and whether the videos run at
// all (PortraitVideos.tsx sets that; the footer's MotionToggle hides when they don't). Read with
// useSyncExternalStore; PortraitVideos subscribes to apply a change to every copy at once.
const STORAGE_KEY = "prestage:videos-paused";
let paused: boolean | undefined; // read from the session on first use
let available = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function subscribeVideoPause(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isVideoPaused() {
  if (paused === undefined) {
    try {
      paused = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      paused = false; // storage blocked: the choice lasts for this page view only
    }
  }
  return paused;
}

export function setVideoPaused(next: boolean) {
  paused = next;
  try {
    sessionStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {}
  notify();
}

export const areVideosAvailable = () => available;

export function setVideosAvailable(next: boolean) {
  if (available === next) return;
  available = next;
  notify();
}
