/** The shot's progress from 0 to 1, as its scroll-driven animations see it: the "contain" range of the
 *  track, from the track's top at the viewport top to its bottom at the viewport bottom. */
export function trackProgress(track: HTMLElement) {
  return Math.min(1, Math.max(0, -track.getBoundingClientRect().top / (track.offsetHeight - window.innerHeight)));
}

// The portrait canvas gives two beats more scroll than the desktop's: the dive through the 30% to the
// resume, twice as much, and the zoom into the avatar and out to the lane, half as much again. Its track
// is longer by that much (shot.css), so every other beat keeps its distance. "Story" progress is the
// desktop's percentages on both canvases.
const STRETCHES = [
  { from: 0.204, to: 0.324545, by: 2 },
  { from: 0.4818, to: 0.5909, by: 1.5 },
];
// The portrait track, in units of the desktop's.
const LENGTH = STRETCHES.reduce((length, { from, to, by }) => length + (to - from) * (by - 1), 1);

export const isPortrait = (track: HTMLElement) => track.querySelector(".shot-portrait") !== null;

/** Where a moment of the story is on the portrait track (0 to 1). */
export function toPortraitTrack(story: number) {
  return STRETCHES.reduce((at, { from, to, by }) => at + (Math.min(Math.max(story, from), to) - from) * (by - 1), story) / LENGTH;
}

function fromPortraitTrack(progress: number) {
  let story = progress * LENGTH;
  for (const { from, to, by } of STRETCHES) {
    if (story <= from) break; // the later ones are further on
    story = Math.max(from + (story - from) / by, story - (to - from) * (by - 1));
  }
  return story;
}

/** Where a moment of the story is on a canvas's track, and back. */
export const toTrack = (story: number, portrait: boolean) => (portrait ? toPortraitTrack(story) : story);
export const fromTrack = (progress: number, portrait: boolean) => (portrait ? fromPortraitTrack(progress) : progress);

/** The shot's progress in the desktop's percentages, whichever canvas is showing. */
export const storyProgress = (track: HTMLElement) => fromTrack(trackProgress(track), isPortrait(track));
