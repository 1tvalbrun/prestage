/** The shot's progress from 0 to 1, as its scroll-driven animations see it: the "contain" range of the
 *  track, from the track's top at the viewport top to its bottom at the viewport bottom. */
export function trackProgress(track: HTMLElement) {
  return Math.min(1, Math.max(0, -track.getBoundingClientRect().top / (track.offsetHeight - window.innerHeight)));
}
