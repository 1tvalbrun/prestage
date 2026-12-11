// The portrait canvas and the boxes its moves run between. Every box is laid out for the smallest
// canvas (CANVAS); on a taller screen the canvas grows by var(--spare) and the layers spread that
// height between their elements (withSpare), and on a wider one it reaches var(--bleed) past the
// column on each side (app/shot.css). app/shot.css copies these into its keyframes: change both
// together. CANVAS, HERO_FRAME, ROOM_FRAME and BRIEF_CARD into frameMovePortrait and
// paperMovePortrait; for the circle grow (escenePortrait, lframePortrait, worldCamPortrait,
// c4ClipPortrait), LANE_FRAME, CARD_THUMB and CARD_SCALE, the Audit card's place in the picker grid
// (PortraitLanes.tsx) and the avatar circle's place in the brief card (PortraitBrief.tsx).

export type Rect = { left: number; top: number; width: number; height: number };

export const CANVAS = { width: 390, height: 750 };

/** Valeria's frame in the hero (4:5), and once it has settled into the room. */
export const HERO_FRAME: Rect = { left: 49, top: 306, width: 292, height: 365 };
export const ROOM_FRAME: Rect = { left: 12, top: 84, width: 366, height: 372 };

/** The resume at rest after the dive's zoom-out, and the brief card it then settles into. */
export const PAPER: Rect = { left: 16, top: 202, width: 358, height: 440 };
export const BRIEF_CARD: Rect = { left: 20, top: 304, width: 350, height: 430 };

/** The lane screen's portrait (about 4:5). A picker card shows just this part of its lane screen. */
export const LANE_FRAME: Rect = { left: 28, top: 20, width: 334, height: 418 };

/** A picker card's thumbnail, and the scale its lane screen is drawn at to fill it. Half size, with
 *  even offsets, so every layer of the camera move lands on whole pixels: at fractional offsets the
 *  live card's frame sat a pixel off the avatar circle it grows from, and drew softer. */
export const CARD_THUMB = { width: 167, height: 209 };
export const CARD_SCALE = CARD_THUMB.width / LANE_FRAME.width;

export const px = (n: number) => `${n}px`;
/** n px, plus this share of the height the screen has beyond CANVAS. */
export const withSpare = (n: number, share: number) => `calc(${n}px + var(--spare) * ${share})`;
export const rectStyle = ({ left, top, width, height }: Rect) => ({ left: px(left), top: px(top), width: px(width), height: px(height) });
