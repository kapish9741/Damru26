import { r2 } from "@/lib/r2";
/**
 * Sponsors page configuration.
 *
 * Replace the placeholder entries in SPONSOR_TIERS with the real sponsors. `logo` is optional:
 * when it is set (a path under /public), the logo is shown; otherwise the name is printed.
 *
 * Logos live in /public/sponsors/v2/. They are cropped tight to the artwork and exported on a shared 480x240
 * transparent canvas, so they all render at a matching size with no per-logo tweaking. The folder is served with a
 * one-year `immutable` cache (see next.config.js), so never overwrite a file there: put the new set in
 * /public/sponsors/v3/ and update the paths.
 */

export interface Sponsor {
  name: string;
  /** Optional logo under /public, e.g. "/sponsors/v2/acme.webp" (480x240 canvas, artwork cropped tight). */
  logo?: string;
  /** Optional link to the sponsor's site. */
  href?: string;
  /** Optional size multiplier for the logo on its sticker (default 1). */
  scale?: number;
}

export type SponsorMotif = "palace" | "sun" | "kite";

export interface SponsorTier {
  id: string;
  label: string;
  /** Illustration printed on the card of every sponsor in this tier, when it has no photo. */
  motif: SponsorMotif;
  sponsors: Sponsor[];
}

export const SPONSOR_COPY = {
  title: "Past Sponsors",
  intro:
    "Damru '26 is made possible by the partners who keep the royal stage lit. Thank you for backing the festival.",
};

export const SPONSOR_TIERS: SponsorTier[] = [
  {
    id: "title",
    label: "Title Partner",
    motif: "palace",
    sponsors: [
      { name: "Google Cloud", logo: r2("/sponsors/v2/googlecloud.webp") },
      { name: "Apple", logo: r2("/sponsors/v2/apple.webp") },
    ],
  },
  {
    id: "presenting",
    label: "Presenting Partner",
    motif: "sun",
    sponsors: [
      { name: "Adobe", logo: r2("/sponsors/v2/adobe.webp") },
      { name: "Nestlé", logo: r2("/sponsors/v2/nestle.webp") },
      { name: "Red Bull", logo: r2("/sponsors/v2/redbull.webp") },
      { name: "Domino's", logo: r2("/sponsors/v2/dominos.webp") },
      { name: "Pizza Hut", logo: r2("/sponsors/v2/pizzahut.webp") },
      { name: "Zerodha", logo: r2("/sponsors/v2/zerodha.webp") },
      { name: "LaPinoz", logo: r2("/sponsors/v2/lapinoz.webp") },
    ],
  },
  {
    id: "supporting",
    label: "Supporting Partner",
    motif: "kite",
    sponsors: [
      { name: "AbhiBus", logo: r2("/sponsors/v2/abhibus.webp") },
      { name: "Coolberg", logo: r2("/sponsors/v2/coolberg.webp") },
      { name: "FastnUp", logo: r2("/sponsors/v2/fastnup.webp") },
      { name: "Haldiram's", logo: r2("/sponsors/v2/haldirams.svg") },
      { name: "KPMG", logo: r2("/sponsors/v2/kpmg.webp") },
      { name: "Krafton", logo: r2("/sponsors/v2/krafton.webp") },
      { name: "Baskin Robbins", logo: r2("/sponsors/v2/baskinrobbins.webp") },
      { name: "Plum", logo: r2("/sponsors/v2/plum.webp") },
      { name: "Ramada", logo: r2("/sponsors/v2/ramada.webp") },
      { name: "realme", logo: r2("/sponsors/v2/realme.webp") },
      { name: "Unstop", logo: r2("/sponsors/v2/unstop.webp") },
    ],
  },
];

/**
 * Fixed scenery particles, so server and client render identically (no Math.random).
 */


/** Sand grains rising and drifting, precomputed so server and client render identical values. */
export const SAND_GRAINS: { top: number; size: number; dur: number; delay: number; rise: number; tone: string }[] = [
  { top: 48.24, size: 2.08, dur: 11.42, delay: -3.81, rise: -9.24, tone: "#f3d9a4" },
  { top: 79.44, size: 2.22, dur: 12.78, delay: -14.86, rise: -11.43, tone: "#f3d9a4" },
  { top: 69.61, size: 3.09, dur: 11.67, delay: -9.7, rise: -10.45, tone: "#d9a866" },
  { top: 63.47, size: 3.01, dur: 17.13, delay: -0.62, rise: -25.83, tone: "#d9a866" },
  { top: 53.25, size: 4.82, dur: 14.56, delay: -1.93, rise: -12.38, tone: "#f3d9a4" },
  { top: 84.11, size: 3.61, dur: 17.16, delay: -4.81, rise: -12.13, tone: "#d9a866" },
  { top: 80.16, size: 3.71, dur: 15.19, delay: -17.53, rise: -22.97, tone: "#d9a866" },
  { top: 66.21, size: 3.7, dur: 10.09, delay: -7.7, rise: -28.49, tone: "#d9a866" },
  { top: 67.31, size: 3.72, dur: 16.6, delay: -0.06, rise: -22.78, tone: "#f3d9a4" },
  { top: 67.22, size: 3.7, dur: 9.53, delay: -9.0, rise: -29.46, tone: "#d9a866" },
  { top: 39.11, size: 3.13, dur: 11.58, delay: -10.39, rise: -27.18, tone: "#f3d9a4" },
  { top: 71.17, size: 4.75, dur: 15.67, delay: -13.27, rise: -19.61, tone: "#f3d9a4" },
  { top: 72.22, size: 4.44, dur: 14.69, delay: -11.36, rise: -28.27, tone: "#f3d9a4" },
  { top: 60.47, size: 2.59, dur: 10.2, delay: -0.36, rise: -19.56, tone: "#f3d9a4" },
  { top: 85.55, size: 4.24, dur: 9.57, delay: -7.57, rise: -15.03, tone: "#d9a866" },
  { top: 57.08, size: 4.0, dur: 10.87, delay: -6.32, rise: -23.07, tone: "#f3d9a4" },
  { top: 61.65, size: 4.87, dur: 13.41, delay: -4.37, rise: -19.87, tone: "#d9a866" },
  { top: 51.32, size: 3.37, dur: 12.97, delay: -8.39, rise: -18.26, tone: "#f3d9a4" },
  { top: 93.29, size: 4.78, dur: 10.43, delay: -5.98, rise: -8.86, tone: "#f3d9a4" },
  { top: 77.76, size: 3.5, dur: 9.24, delay: -16.14, rise: -27.8, tone: "#f3d9a4" },
  { top: 86.47, size: 3.57, dur: 10.23, delay: -14.68, rise: -28.66, tone: "#f3d9a4" },
  { top: 85.71, size: 3.49, dur: 14.59, delay: -7.71, rise: -21.6, tone: "#f3d9a4" },
  { top: 40.43, size: 2.31, dur: 16.1, delay: -17.2, rise: -25.11, tone: "#d9a866" },
  { top: 73.17, size: 2.25, dur: 10.74, delay: -7.72, rise: -21.68, tone: "#d9a866" },
  { top: 90.28, size: 3.23, dur: 10.58, delay: -14.23, rise: -25.0, tone: "#f3d9a4" },
  { top: 50.78, size: 4.63, dur: 9.88, delay: -8.02, rise: -26.04, tone: "#d9a866" },
  { top: 80.89, size: 3.73, dur: 17.93, delay: -17.51, rise: -14.99, tone: "#f3d9a4" },
  { top: 46.67, size: 2.45, dur: 9.65, delay: -7.34, rise: -11.83, tone: "#f3d9a4" },
  { top: 89.07, size: 3.63, dur: 16.22, delay: -9.88, rise: -28.76, tone: "#f3d9a4" },
  { top: 47.97, size: 4.31, dur: 12.48, delay: -10.05, rise: -29.8, tone: "#d9a866" },
  { top: 57.25, size: 2.04, dur: 15.78, delay: -4.31, rise: -22.34, tone: "#d9a866" },
  { top: 69.57, size: 3.89, dur: 16.54, delay: -7.25, rise: -28.51, tone: "#f3d9a4" },
  { top: 58.59, size: 2.11, dur: 13.48, delay: -17.58, rise: -20.92, tone: "#f3d9a4" },
  { top: 60.64, size: 3.18, dur: 10.39, delay: -0.0, rise: -22.83, tone: "#d9a866" },
  { top: 69.93, size: 2.58, dur: 12.49, delay: -15.12, rise: -22.1, tone: "#d9a866" },
  { top: 44.42, size: 4.18, dur: 15.24, delay: -11.6, rise: -13.09, tone: "#d9a866" },
  { top: 73.82, size: 4.17, dur: 17.38, delay: -13.26, rise: -25.11, tone: "#f3d9a4" },
  { top: 91.8, size: 4.43, dur: 10.24, delay: -4.73, rise: -27.16, tone: "#f3d9a4" },
  { top: 51.93, size: 3.39, dur: 15.05, delay: -10.28, rise: -28.77, tone: "#d9a866" },
  { top: 52.68, size: 3.31, dur: 12.24, delay: -4.0, rise: -13.84, tone: "#f3d9a4" },
  { top: 81.8, size: 3.28, dur: 12.32, delay: -14.6, rise: -9.16, tone: "#d9a866" },
  { top: 85.82, size: 3.26, dur: 15.01, delay: -8.04, rise: -26.94, tone: "#d9a866" },
  { top: 73.83, size: 2.29, dur: 9.73, delay: -10.45, rise: -18.09, tone: "#f3d9a4" },
  { top: 42.48, size: 3.5, dur: 9.49, delay: -5.48, rise: -10.03, tone: "#d9a866" },
  { top: 65.89, size: 3.46, dur: 11.13, delay: -2.77, rise: -12.92, tone: "#f3d9a4" },
  { top: 83.29, size: 4.84, dur: 12.7, delay: -15.83, rise: -27.47, tone: "#f3d9a4" },
  { top: 79.35, size: 2.72, dur: 11.71, delay: -12.27, rise: -24.54, tone: "#d9a866" },
  { top: 42.96, size: 4.93, dur: 12.32, delay: -12.57, rise: -9.53, tone: "#d9a866" },
  { top: 62.26, size: 3.95, dur: 12.59, delay: -5.01, rise: -17.7, tone: "#f3d9a4" },
  { top: 93.17, size: 4.26, dur: 14.49, delay: -3.97, rise: -26.78, tone: "#d9a866" },
  { top: 88.83, size: 3.91, dur: 11.78, delay: -2.69, rise: -26.27, tone: "#d9a866" },
  { top: 64.96, size: 3.19, dur: 13.65, delay: -13.51, rise: -15.86, tone: "#f3d9a4" },
  { top: 57.67, size: 3.3, dur: 14.42, delay: -0.65, rise: -24.4, tone: "#f3d9a4" },
  { top: 65.5, size: 2.39, dur: 14.32, delay: -5.42, rise: -17.16, tone: "#f3d9a4" },
  { top: 42.29, size: 3.14, dur: 16.75, delay: -5.1, rise: -16.72, tone: "#f3d9a4" },
  { top: 88.98, size: 3.95, dur: 15.42, delay: -10.32, rise: -18.01, tone: "#d9a866" },
  { top: 54.45, size: 4.71, dur: 10.03, delay: -0.27, rise: -14.6, tone: "#d9a866" },
  { top: 57.1, size: 3.91, dur: 14.57, delay: -12.45, rise: -21.7, tone: "#d9a866" },
  { top: 72.54, size: 2.62, dur: 13.77, delay: -14.91, rise: -22.79, tone: "#d9a866" },
  { top: 71.3, size: 4.7, dur: 17.99, delay: -17.03, rise: -8.81, tone: "#f3d9a4" },
  { top: 66.76, size: 4.69, dur: 12.25, delay: -7.75, rise: -13.44, tone: "#f3d9a4" },
  { top: 53.87, size: 4.64, dur: 9.47, delay: -15.63, rise: -12.38, tone: "#f3d9a4" },
  { top: 90.65, size: 3.46, dur: 17.05, delay: -0.51, rise: -8.1, tone: "#f3d9a4" },
  { top: 91.51, size: 2.84, dur: 17.61, delay: -10.37, rise: -12.09, tone: "#d9a866" },
  { top: 45.81, size: 4.41, dur: 16.66, delay: -15.48, rise: -23.23, tone: "#d9a866" },
  { top: 77.17, size: 4.05, dur: 16.14, delay: -9.69, rise: -27.28, tone: "#f3d9a4" },
  { top: 42.57, size: 3.54, dur: 12.07, delay: -4.75, rise: -23.19, tone: "#d9a866" },
  { top: 93.29, size: 2.83, dur: 16.56, delay: -15.64, rise: -29.73, tone: "#f3d9a4" },
  { top: 67.77, size: 4.16, dur: 15.95, delay: -3.59, rise: -28.89, tone: "#f3d9a4" },
  { top: 60.4, size: 4.37, dur: 16.35, delay: -15.3, rise: -18.51, tone: "#d9a866" },
  { top: 71.45, size: 3.84, dur: 9.32, delay: -11.33, rise: -21.79, tone: "#d9a866" },
  { top: 63.04, size: 4.01, dur: 11.8, delay: -2.54, rise: -27.58, tone: "#d9a866" },
  { top: 63.99, size: 4.38, dur: 13.62, delay: -10.26, rise: -8.11, tone: "#f3d9a4" },
  { top: 38.27, size: 4.73, dur: 16.36, delay: -13.6, rise: -11.62, tone: "#f3d9a4" },
  { top: 78.83, size: 2.9, dur: 17.25, delay: -13.2, rise: -16.41, tone: "#d9a866" },
  { top: 56.66, size: 4.77, dur: 12.62, delay: -4.39, rise: -19.51, tone: "#d9a866" },
  { top: 51.21, size: 3.99, dur: 13.83, delay: -3.93, rise: -12.9, tone: "#f3d9a4" },
  { top: 83.9, size: 2.55, dur: 16.13, delay: -3.6, rise: -28.36, tone: "#f3d9a4" },
  { top: 92.88, size: 3.78, dur: 12.56, delay: -9.65, rise: -25.85, tone: "#d9a866" },
  { top: 53.04, size: 4.63, dur: 13.33, delay: -3.05, rise: -29.45, tone: "#d9a866" },
];

/** Dust puffs rolling across the dunes. */
export const DUST_PUFFS: { top: number; size: number; dur: number; delay: number }[] = [
  { top: 51.38, size: 90.11, dur: 38.88, delay: -21.88 },
  { top: 50.74, size: 147.59, dur: 30.0, delay: -23.18 },
  { top: 85.79, size: 78.27, dur: 31.81, delay: -29.89 },
  { top: 69.83, size: 80.9, dur: 33.13, delay: -24.48 },
  { top: 80.8, size: 61.58, dur: 27.5, delay: -8.12 },
  { top: 62.67, size: 66.1, dur: 34.28, delay: -7.99 },
  { top: 78.83, size: 112.71, dur: 30.5, delay: -22.82 },
  { top: 48.51, size: 138.55, dur: 33.43, delay: -13.42 },
  { top: 82.92, size: 109.83, dur: 31.59, delay: -21.58 },
  { top: 87.15, size: 66.92, dur: 30.67, delay: -1.01 },
  { top: 52.47, size: 115.07, dur: 36.8, delay: -10.28 },
  { top: 86.26, size: 80.94, dur: 30.08, delay: -25.27 },
  { top: 50.39, size: 104.49, dur: 37.53, delay: -19.47 },
  { top: 69.25, size: 71.2, dur: 37.68, delay: -24.52 },
];

/** Thin wind streaks through the sky. */
export const WIND_STREAKS: { top: number; width: number; dur: number; delay: number }[] = [
  { top: 53.46, width: 196.4, dur: 15.22, delay: -6.97 },
  { top: 30.25, width: 161.08, dur: 18.25, delay: -7.07 },
  { top: 36.39, width: 205.29, dur: 20.64, delay: -12.58 },
  { top: 51.83, width: 278.72, dur: 16.99, delay: -10.32 },
  { top: 54.91, width: 153.65, dur: 16.13, delay: -8.5 },
  { top: 59.67, width: 165.03, dur: 16.78, delay: -6.66 },
  { top: 45.9, width: 161.67, dur: 14.9, delay: -7.86 },
  { top: 49.38, width: 127.73, dur: 13.91, delay: -2.14 },
  { top: 59.59, width: 184.62, dur: 16.49, delay: -5.85 },
];

/** Sand blown low across the dunes (top in %, w/h in px, dur/delay in seconds). */
export const SAND_STREAMS: { top: number; w: number; h: number; dur: number; delay: number }[] = [
  { top: 80.27, w: 314.77, h: 4.07, dur: 10.43, delay: -7.85 },
  { top: 61.76, w: 164.89, h: 3.85, dur: 8.18, delay: -4.19 },
  { top: 67.64, w: 208.24, h: 4.52, dur: 7.2, delay: -7.7 },
  { top: 63.63, w: 226.89, h: 4.81, dur: 6.99, delay: -6.66 },
  { top: 76.36, w: 157.31, h: 4.99, dur: 8.9, delay: -1.75 },
  { top: 85.18, w: 205.17, h: 4.99, dur: 9.28, delay: -0.85 },
  { top: 80.33, w: 238.31, h: 4.44, dur: 6.08, delay: -7.69 },
  { top: 60.29, w: 195.53, h: 4.5, dur: 5.48, delay: -2.77 },
  { top: 58.88, w: 161.9, h: 2.54, dur: 8.14, delay: -7.83 },
  { top: 76.66, w: 299.27, h: 3.77, dur: 11.45, delay: -0.83 },
  { top: 63.34, w: 162.39, h: 4.76, dur: 9.96, delay: -4.48 },
  { top: 79.68, w: 136.48, h: 3.43, dur: 7.84, delay: -1.39 },
  { top: 80.67, w: 162.95, h: 3.67, dur: 8.52, delay: -8.12 },
  { top: 68.14, w: 298.25, h: 3.47, dur: 8.39, delay: -4.69 },
  { top: 76.74, w: 305.42, h: 4.89, dur: 8.13, delay: -6.38 },
  { top: 92.09, w: 135.57, h: 4.97, dur: 10.36, delay: -8.87 },
  { top: 85.33, w: 106.89, h: 3.51, dur: 5.79, delay: -5.54 },
  { top: 81.15, w: 282.84, h: 3.6, dur: 7.96, delay: -2.24 },
  { top: 92.74, w: 295.3, h: 2.06, dur: 5.63, delay: -6.94 },
  { top: 84.23, w: 196.49, h: 4.29, dur: 6.43, delay: -5.86 },
  { top: 81.47, w: 223.23, h: 2.99, dur: 11.65, delay: -4.56 },
  { top: 80.04, w: 253.02, h: 4.5, dur: 10.34, delay: -8.26 },
];

/** Minimal clouds drawn in code: top in %, w in vw, shape picks one of three outlines, dur/delay in seconds. */
export const SKY_CLOUDS = [
  { shape: 0, top: 5, w: 13, dur: 90, delay: -12 },
  { shape: 1, top: 16, w: 9, dur: 115, delay: -60 },
  { shape: 2, top: 26, w: 11, dur: 100, delay: -30 },
  { shape: 1, top: 9, w: 7, dur: 130, delay: -85 },
  { shape: 2, top: 2, w: 10, dur: 105, delay: -45 },
  { shape: 0, top: 21, w: 8, dur: 120, delay: -20 },
  { shape: 1, top: 13, w: 12, dur: 95, delay: -70 },
  { shape: 2, top: 30, w: 7, dur: 125, delay: -8 },
  { shape: 0, top: 7, w: 15, dur: 100, delay: -50 },
];
