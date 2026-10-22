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
  jaipur: frame("jaipur", 1024, 1536, { left: 7.23, top: 13.41, width: 85.35, height: 79.10 }),
  jodhpur: frame("jodhpur", 1544, 1019, { left: 5.18, top: 15.70, width: 89.25, height: 74.19 }),
  palace: frame("palace", 1493, 1053, { left: 5.83, top: 18.99, width: 88.41, height: 65.05 }),
  camel: frame("camel", 1254, 1254, { left: 6.62, top: 16.91, width: 85.41, height: 77.99 }),
  elephant: frame("elephant", 1254, 1254, { left: 6.06, top: 13.08, width: 87.80, height: 79.51 }),
  "udaipur-lake": frame("udaipur-lake", 1546, 1017, { left: 6.53, top: 14.65, width: 86.87, height: 70.50 }),
  chhatri: frame("chhatri", 1811, 868, { left: 5.25, top: 17.86, width: 89.12, height: 68.20 }),
  "fort-sun": frame("fort-sun", 2032, 774, { left: 4.08, top: 17.70, width: 91.83, height: 69.12 }),
  dancer: frame("dancer", 1353, 1163, { left: 5.69, top: 18.74, width: 88.25, height: 73.00 }),
  peacock: frame("peacock", 1748, 900, { left: 4.92, top: 14.56, width: 89.59, height: 73.78 }),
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
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.06.webp", alt: "Festival crowd cheering with raised hands" },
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
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.14.webp", alt: "Dancers in orange costumes on a lit stage" },
    year: "2022",
    tagline: "Where It All Began",
    ink: "blue",
    rotate: -4,
    z: 7,
    layout: { x: 550, y: 368, w: 470 },
  },
  {
    id: "2023",
    slot: "C",
    frame: "jaipur",
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.23.webp", alt: "Crowd dancing under purple stage lights" },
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
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.40.webp", alt: "Audience in a blue-lit concert hall" },
    year: "2024",
    tagline: "A Night to Remember",
    ink: "blue",
    labelAt: "right",
    rotate: 0,
    z: 6,
    layout: { x: 1350, y: 365, w: 600 },
  },
  {
    id: "lanterns",
    slot: "E",
    frame: "elephant",
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.49.webp", alt: "Silhouetted crowd with hands raised before a bright stage" },
    ink: "blue",
    rotate: -1,
    z: 3,
    layout: { x: 162, y: 765, w: 315 },
  },
  {
    id: "palace",
    slot: "F",
    frame: "palace",
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.59.webp", alt: "Stage performers under red and pink lights" },
    ink: "pink",
    rotate: 1,
    z: 2,
    layout: { x: 500, y: 700, w: 400 },
  },
  {
    id: "elephant",
    slot: "G",
    frame: "elephant",
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.06.webp", alt: "Festival crowd cheering with raised hands" },
    ink: "blue",
    rotate: 1,
    z: 4,
    layout: { x: 854, y: 759, w: 332 },
  },
  {
    id: "phones",
    slot: "H",
    frame: "camel",
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.14.webp", alt: "Dancers in orange costumes on a lit stage" },
    ink: "pink",
    rotate: 4,
    z: 8,
    layout: { x: 1214, y: 744, w: 368 },
  },
  {
    id: "2025",
    slot: "I/J",
    frame: "jaipur",
    photo: { src: "/festimages/web/Pasted 21-10-2026 at 10.19.23.webp", alt: "Crowd dancing under purple stage lights" },
    year: "2025",
    tagline: "Bolder Than Ever",
    ink: "amber",
    rotate: -3,
    z: 5,
    layout: { x: 1530, y: 742, w: 258 },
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
