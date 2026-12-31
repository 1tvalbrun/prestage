import { storyProgress } from "@/lib/track-progress";

export type Rgb = [red: number, green: number, blue: number];

const WHITE: Rgb = [255, 255, 255];
const ROOM: Rgb = [15, 18, 23];
const LANES: Rgb = [13, 15, 19];
const PAGE: Rgb = [245, 244, 240];

// In the desktop's percentages (shot.css): the 30% chip's white spread, until the scene behind it is
// white too; and the zoom into the avatar and out to the lane.
const DIVE = { from: 0.2318, to: 0.255 };
const ZOOM = { from: 0.4818, to: 0.5909 };
const PULL_BACK = { from: 0.865, to: 0.885 }; // the lanes' dark backdrop clearing to the picker's page

const parse = (color: string) => (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as Rgb;

/** What the portrait canvas shows at the height `line`, near the foot of the screen, as one colour.
 *  Mostly that is the stage's own background (letterboxPortrait in shot.css). In the zooms something
 *  else fills the screen before the background changes: it counts once it has reached the line. */
export function sceneBackground(track: HTMLElement, line: number): Rgb {
  const canvas = track.querySelector<HTMLElement>(".shot-portrait")!;
  const find = (selector: string) => canvas.querySelector<HTMLElement>(selector)!;
  const story = storyProgress(track);

  if (story > DIVE.from && story < DIVE.to) {
    const chip = find(".room .cap-chip");
    const box = chip.getBoundingClientRect();
    const spread = parseFloat(getComputedStyle(chip).boxShadow.match(/([\d.]+)px(?!.*px)/)?.[1] ?? "0");
    return box.bottom + (spread * box.height) / chip.offsetHeight >= line ? WHITE : ROOM;
  }

  const stage = parse(getComputedStyle(canvas.parentElement!).backgroundColor);
  if (story > ZOOM.from && story < ZOOM.to) {
    // The foot of her photo is her dark jacket, and the lanes that follow are dark.
    if (find(".lframe").getBoundingClientRect().bottom >= line) return LANES;
    const card = find(".brief-card").getBoundingClientRect();
    if (isLight(stage) && card.left <= 0 && card.right >= window.innerWidth && card.bottom >= line) return WHITE;
  }

  // Two layers clear at once here, the backdrop and a shade over it (worldShadePortrait).
  const clearing = (story - PULL_BACK.from) / (PULL_BACK.to - PULL_BACK.from);
  if (clearing > 0 && clearing < 1) return LANES.map((dark, i) => Math.round(dark + (PAGE[i] - dark) * clearing ** 2)) as Rgb;
  return stage;
}

/** Whether near-black reads better on it than white. */
export function isLight(color: Rgb) {
  const [r, g, b] = color.map((channel) => (channel / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18;
}
