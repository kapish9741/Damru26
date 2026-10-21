/**
 * Past Gallery configuration.
 *
 * To swap in the real Damru photographs, change ONLY the `photo.src` (and `photo.alt` /
 * `photo.position`) of the entries in POSTCARDS below. Drop the files into
 * /public/pastgallery/photos/ (or anywhere under /public) and point `src` at them.
 *
 * Frame art + photo-window geometry live in FRAMES. Window values are percentages of the
 * frame image and were measured from each PNG's transparent opening; a matching mask in
 * /public/pastgallery/masks/ clips the photo to the real (sometimes tilted) opening.
 */

export type FrameId =
  | "jaipur"
  | "jodhpur"
  | "palace"
  | "camel"
  | "elephant"
  | "udaipur-lake"
  | "chhatri"
  | "fort-sun"
  | "dancer"
  | "peacock";

export type Ink = "pink" | "blue" | "amber";

export interface FrameAsset {
  src: string;
  mask: string;
  /** Intrinsic pixel size of the frame image (used for aspect ratio, no layout shift). */
  width: number;
  height: number;
  /** Photo opening, in % of the frame box. */
  window: { left: number; top: number; width: number; height: number };
}

const frame = (
  id: FrameId,
  width: number,
  height: number,
  window: FrameAsset["window"],
): FrameAsset => ({
  src: `/pastgallery/frames/${id}.webp`,
  mask: `/pastgallery/masks/${id}.webp`,
  width,
  height,
  window,
});

export const FRAMES: Record<FrameId, FrameAsset> = {
  jaipur: frame("jaipur", 992, 1500, { left: 9.02, top: 14.84, width: 78.86, height: 65.08 }),
  jodhpur: frame("jodhpur", 1500, 989, { left: 6.35, top: 14.3, width: 87.17, height: 65.74 }),
  palace: frame("palace", 1482, 1045, { left: 10.39, top: 18.66, width: 81.11, height: 55.89 }),
  camel: frame("camel", 1219, 1235, { left: 8.7, top: 18.14, width: 78.51, height: 58.95 }),
  elephant: frame("elephant", 1232, 1232, { left: 8.2, top: 13.31, width: 83.77, height: 64.94 }),
  "udaipur-lake": frame("udaipur-lake", 1500, 816, { left: 6.47, top: 19.82, width: 85.75, height: 51.54 }),
  chhatri: frame("chhatri", 1500, 719, { left: 6.42, top: 20.21, width: 87.04, height: 48.53 }),
  "fort-sun": frame("fort-sun", 1500, 570, { left: 6.43, top: 24.54, width: 87.03, height: 50.26 }),
  dancer: frame("dancer", 1343, 1154, { left: 10.95, top: 25.91, width: 78.11, height: 51.39 }),
  peacock: frame("peacock", 1500, 773, { left: 6.36, top: 17.42, width: 86.53, height: 60.63 }),
};

/** Shown when a postcard photo fails to load. */
export const FALLBACK_PHOTO = "/pastgallery/photos/stage-magenta.jpg";

/**
 * The gallery is drawn on a fixed 16:9 design canvas (1672 x 941) that CSS scales to fit one
 * viewport. `x` / `y` are the CENTRE of an element and `w` its width, in canvas units; the height
 * follows the frame's aspect ratio. Layout matches the TARGET mockup (see layout.md).
 */
export const CANVAS = { w: 1672, h: 941 } as const;

export interface Box {
  x: number;
  y: number;
  w: number;
}

export interface PostcardData {
  id: string;
  /** Mockup slot letter (A–I), see layout.md. */
  slot: string;
  frame: FrameId;
  /** Omit to leave the photo window empty. */
  photo?: {
    src: string;
    alt: string;
    /** CSS object-position used to tune the crop. */
    position?: string;
  };
  /** Edition year + tagline are printed on a small label on the card. */
  year?: string;
  tagline?: string;
  ink: Ink;
  /** Which bottom corner the year tag sits in (default left). */
  labelAt?: "left" | "right";
  /** Resting rotation in degrees. */
  rotate: number;
  /** Stacking order among neighbours. */
  z: number;
  layout: Box;
}

export const POSTCARDS: PostcardData[] = [
  {
    id: "2021",
    slot: "A",
    frame: "jaipur",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.06.png", alt: "Festival crowd cheering with raised hands" },
    year: "2021",
    tagline: "Pure Energy",
    ink: "pink",
    rotate: -6,
    z: 2,
    layout: { x: 180, y: 372, w: 280 },
  },
  {
    id: "2022",
    slot: "B",
    frame: "jodhpur",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.14.png", alt: "Dancers in orange costumes on a lit stage" },
    year: "2022",
    tagline: "Where It All Began",
    ink: "blue",
    rotate: -4,
    z: 7,
    layout: { x: 531, y: 368, w: 470 },
  },
  {
    id: "2023",
    slot: "C",
    frame: "jaipur",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.23.png", alt: "Crowd dancing under purple stage lights" },
    year: "2023",
    tagline: "Bigger Louder Brighter",
    ink: "pink",
    rotate: -1,
    z: 10,
    layout: { x: 922, y: 380, w: 285 },
  },
  {
    id: "2024",
    slot: "D",
    frame: "jodhpur",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.40.png", alt: "Audience in a blue-lit concert hall" },
    year: "2024",
    tagline: "A Night to Remember",
    ink: "blue",
    labelAt: "right",
    rotate: 0,
    z: 6,
    layout: { x: 1348, y: 365, w: 600 },
  },
  {
    id: "lanterns",
    slot: "E",
    frame: "elephant",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.49.png", alt: "Silhouetted crowd with hands raised before a bright stage" },
    ink: "blue",
    rotate: -1,
    z: 3,
    layout: { x: 195, y: 765, w: 315 },
  },
  {
    id: "palace",
    slot: "F",
    frame: "palace",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.59.png", alt: "Stage performers under red and pink lights" },
    ink: "pink",
    rotate: 1,
    z: 2,
    layout: { x: 516, y: 725, w: 425 },
  },
  {
    id: "elephant",
    slot: "G",
    frame: "elephant",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.06.png", alt: "Festival crowd cheering with raised hands" },
    ink: "blue",
    rotate: 1,
    z: 4,
    layout: { x: 854, y: 759, w: 332 },
  },
  {
    id: "phones",
    slot: "H",
    frame: "camel",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.14.png", alt: "Dancers in orange costumes on a lit stage" },
    ink: "pink",
    rotate: 4,
    z: 8,
    layout: { x: 1214, y: 744, w: 368 },
  },
  {
    id: "2025",
    slot: "I/J",
    frame: "jaipur",
    photo: { src: "/festimages/Pasted 21-10-2026 at 10.19.23.png", alt: "Crowd dancing under purple stage lights" },
    year: "2025",
    tagline: "Bolder Than Ever",
    ink: "amber",
    rotate: -3,
    z: 5,
    layout: { x: 1534, y: 731, w: 258 },
  },
];

/** Twinkling four-point stars, as % of the canvas. */
export const SPARKLES = [
  { x: 3.5, y: 13, s: 22 },
  { x: 96, y: 12, s: 20 },
  { x: 24, y: 94, s: 22 },
  { x: 52, y: 95, s: 20 },
];

export const GALLERY_COPY = {
  title: "Past Gallery",
} as const;
