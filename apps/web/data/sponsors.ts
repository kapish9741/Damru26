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
