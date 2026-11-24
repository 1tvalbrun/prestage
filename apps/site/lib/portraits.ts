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
  src: string;
  /** object-position and transform-origin, as "x% y%" */
  position: string;
  zoom: number;
};

// The interview face is the hero face (hero card, full bleed, room, brief-card circle,
// lane frame, picker card, closing). Replace this entry with a dedicated hero still.
export const HERO_PORTRAIT: Portrait = {
  src: "/images/counterparts/valeria-castillo.jpg",
  position: "50.3% 0%",
  zoom: 1.69,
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
