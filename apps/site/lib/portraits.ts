// One crop per counterpart portrait, reused everywhere that face appears. The avatar
// circle → lane frame swap and the lane-to-lane swaps are only invisible because every
// copy of a face uses exactly the same image and crop.
//
// The app portraits are framed wider than the mock's face, so each crop zooms in:
// `zoom` scales the cover-fitted image until the face fills the frame the way the
// reference face did (face height ≈ 52% of the frame), and `position` is both the
// object-position and the zoom origin, chosen so the eyes land where the reference
// face's eyes sat in the hero card (≈ 51.6% across, 42.5% down). Values come from
// Apple Vision face boxes on the source images.
export type Portrait = {
  /** The still. For a counterpart with a video it is the video's first frame, at 1920 wide. */
  src: string;
  /** object-position and transform-origin, as "x% y%" */
  position: string;
  zoom: number;
  /** The idle loop, if the counterpart has one; without it every placement shows the still. */
  video?: readonly VideoSource[];
};

export type VideoSource = { src: string; type: string; media?: string };

/** A counterpart's idle loop, as encoded by scripts/counterpart-video/encode.sh into
 *  public/videos/counterparts. In <source> order: viewports under 768px get the 960-wide encodes,
 *  the rest the 1920; AV1 first, H.264 for browsers that can't play it. The codec strings are the
 *  profile and level that script encodes at. */
const counterpartVideo = (name: string): readonly VideoSource[] => [
  { src: `/videos/counterparts/${name}-960.webm`, type: 'video/webm; codecs="av01.0.04M.08"', media: "(max-width: 767px)" },
  { src: `/videos/counterparts/${name}-960.mp4`, type: 'video/mp4; codecs="avc1.64001F"', media: "(max-width: 767px)" },
  { src: `/videos/counterparts/${name}-1920.webm`, type: 'video/webm; codecs="av01.0.08M.08"' },
  { src: `/videos/counterparts/${name}-1920.mp4`, type: 'video/mp4; codecs="avc1.640028"' },
];

// The interview face is the hero face (hero card, full bleed, room, brief-card circle,
// lane frame, picker card, closing). Its crop was re-fitted to the video's first frame so the
// eyes land where they did with the earlier photo (that frame's face is 2% larger).
export const HERO_PORTRAIT: Portrait = {
  src: "/images/counterparts/valeria-castillo.jpg",
  position: "50.3% 0%",
  zoom: 1.7,
  video: counterpartVideo("valeria-castillo"),
};

export const FOUNDER_PORTRAIT: Portrait = {
  src: "/images/counterparts/daniel-osei.jpg",
  position: "55.3% 0%",
  zoom: 1.36,
};

export const SALES_PORTRAIT: Portrait = {
  src: "/images/counterparts/cole-merritt.jpg",
  position: "49.8% 6.4%",
  zoom: 1.58,
};

export const AUDIT_PORTRAIT: Portrait = {
  src: "/images/counterparts/priya-nair.jpg",
  position: "50.2% 0.6%",
  zoom: 1.47,
};
