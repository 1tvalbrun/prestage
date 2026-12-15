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
  /** The same still at 960 wide, for the screens that get the 960 video (see stillSources). */
  src960: string;
  /** object-position and transform-origin, as "x% y%" */
  position: string;
  zoom: number;
  /** The idle loop, if the counterpart has one; without it every placement shows the still. */
  video?: readonly VideoSource[];
};

export type VideoSource = { src: string; type: string; media?: string };

/** A still's srcset: viewports under 768px (the ones that get the 960 video) take the 960 still, so
 *  the still and the video that replaces it are the same image, at a fifth of the bytes. The sizes
 *  claim 320px there, which at up to 3× resolution picks the 960; wider viewports always take the
 *  1920, as the video does. */
export const stillSources = (portrait: Portrait) => ({
  srcSet: `${portrait.src960} 960w, ${portrait.src} 1920w`,
  sizes: "(max-width: 767px) 320px, 1920px",
});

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
  src960: "/images/counterparts/valeria-castillo-960.jpg",
  position: "50.3% 0%",
  zoom: 1.7,
  video: counterpartVideo("valeria-castillo"),
};

// The founder face (lane frame, picker card, How it works, closing). Re-fitted the same way to its
// video's first frame (face 0.5% larger): eyes within 2px of the earlier photo in every placement.
export const FOUNDER_PORTRAIT: Portrait = {
  src: "/images/counterparts/daniel-osei.jpg",
  src960: "/images/counterparts/daniel-osei-960.jpg",
  position: "55.4% 0%",
  zoom: 1.358,
  video: counterpartVideo("daniel-osei"),
};

// The sales face (lane frame, picker card, closing). Re-fitted the same way to its video's first
// frame: eyes within 1px of the earlier photo in every placement.
export const SALES_PORTRAIT: Portrait = {
  src: "/images/counterparts/cole-merritt.jpg",
  src960: "/images/counterparts/cole-merritt-960.jpg",
  position: "49.8% 5.9%",
  zoom: 1.577,
  video: counterpartVideo("cole-merritt"),
};

// The audit face (lane frame, which is also the picker's Audit card; closing; Trust avatar). Re-fitted
// the same way to its video's first frame: eyes within 1px of the earlier photo in every placement.
export const AUDIT_PORTRAIT: Portrait = {
  src: "/images/counterparts/priya-nair.jpg",
  src960: "/images/counterparts/priya-nair-960.jpg",
  position: "50.3% 0.3%",
  zoom: 1.47,
  video: counterpartVideo("priya-nair"),
};
