import { r2 } from "@/lib/r2";
import { avifOf } from "@/lib/avif";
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
  /** The lighter AVIF copy of the same frame (same pixels and size); `src` stays the fallback. */
  avif?: string;
  /** Phone-sized copies (840px wide, about 3x the width they are shown at): AVIF and WebP. Same aspect ratio, same pixels scaled down. */
  smAvif?: string;
  smWebp?: string;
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
  src: r2(`/pastgallery/frames/${id}.webp`),
  avif: avifOf(`/pastgallery/frames/${id}.webp`),
  smAvif: `/avif/frames-sm/${id}.avif`,
  smWebp: `/pastgallery/frames-sm/${id}.webp`,
  mask: r2(`/pastgallery/masks/${id}.webp`),
  width,
  height,
  window,
});

export const FRAMES: Record<FrameId, FrameAsset> = {
  jaipur: frame("jaipur", 1024, 1535, { left: 7.62, top: 13.42, width: 84.38, height: 79.41 }),
  jodhpur: frame("jodhpur", 1543, 1019, { left: 5.7, top: 15.11, width: 88.46, height: 74.09 }),
  palace: frame("palace", 1493, 1054, { left: 6.3, top: 16.89, width: 87.47, height: 71.44 }),
  camel: frame("camel", 1254, 1254, { left: 7.81, top: 15.15, width: 84.13, height: 69.94 }),
  elephant: frame("elephant", 1254, 1254, { left: 6.22, top: 13.16, width: 87.32, height: 78.07 }),
  "udaipur-lake": frame("udaipur-lake", 1546, 1017, { left: 6.53, top: 14.65, width: 86.87, height: 70.50 }),
  chhatri: frame("chhatri", 1811, 868, { left: 5.25, top: 18.09, width: 89.51, height: 63.82 }),
  "fort-sun": frame("fort-sun", 2032, 774, { left: 4.18, top: 17.31, width: 91.63, height: 63.18 }),
  dancer: frame("dancer", 1353, 1163, { left: 6.5, top: 18.57, width: 85.88, height: 71.28 }),
  peacock: frame("peacock", 1748, 900, { left: 5.21, top: 14.67, width: 89.53, height: 72.0 }),
};

/** Shown when a postcard photo fails to load. */
export const FALLBACK_PHOTO = r2("/pastglory/pastgalleryimages/p/Damru Fest 2.0 Nov 29 2025 (1).webp");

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
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Fest 2.0 Nov 29 2025 (19)_portrait.webp"), alt: "Damru festival live vocal performance" },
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
    frame: "chhatri",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Nov 30 2025.webp"), alt: "Damru Day 2 grand stage celebration and audience" },
    year: "2022",
    tagline: "Where It All Began",
    ink: "amber",
    rotate: -4,
    z: 7,
    layout: { x: 550, y: 368, w: 482 },
  },
  {
    id: "2023",
    slot: "C",
    frame: "jaipur",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Photo Nov 30 2025_portrait.webp"), alt: "Gajendra Verma performing live on stage at Damru Fest" },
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
    frame: "peacock",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Photo Nov 30 2025 (2).webp"), alt: "The Damru Fest illuminated concert stage and crowd" },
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
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Nov 30 2025 (3).webp"), alt: "Festival excitement and live performance" },
    ink: "blue",
    rotate: -1,
    z: 3,
    layout: { x: 162, y: 765, w: 315 },
  },
  {
    id: "palace",
    slot: "F",
    frame: "dancer",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Nov 30 2025 (10).webp"), alt: "Choreographed dance troupe on the Damru main stage" },
    ink: "pink",
    rotate: 1,
    z: 2,
    layout: { x: 520, y: 690, w: 400 },
  },
  {
    id: "elephant",
    slot: "G",
    frame: "elephant",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Nov 30 2025 (2).webp"), alt: "Live concert energy and stage lighting" },
    ink: "blue",
    rotate: 1,
    z: 4,
    layout: { x: 872, y: 759, w: 332 },
  },
  {
    id: "phones",
    slot: "H",
    frame: "camel",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Day 2 Nov 30 2025 (12).webp"), alt: "Festival attendees celebrating together" },
    ink: "pink",
    rotate: 4,
    z: 8,
    layout: { x: 1214, y: 744, w: 368 },
  },
  {
    id: "2025",
    slot: "I/J",
    frame: "jaipur",
    photo: { src: r2("/pastglory/pastgalleryimages/p/Damru Fest 2.0 Nov 29 2025 (1)_portrait.webp"), alt: "Damru 2025 grand finale performance" },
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
