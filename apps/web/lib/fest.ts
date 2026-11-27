/**
 * Damru '26 — Shared Festival Constants
 *
 * Single source of truth for festival dates, venue, organizers, and metadata.
 * Imported across server components, client components, schema (JsonLd),
 * loaders, countdowns, and metadata configurations to guarantee zero date/venue mismatch.
 */

export const SITE_URL = "https://www.damrufest.in";

export const FEST_CONTACT = {
  general: "fest@rishihood.edu.in",
  publicRelations: "publicrelations@damru.rishihood.edu.in",
} as const;

/** The legal name and contact the passes are sold under (shown in the footer, beside the passes and in the policies). */
export const LEGAL_ENTITY = {
  name: "Aabir Chandan Sarkar",
  email: "aabir.sarkar2024@nst.rishihood.edu.in",
  phone: "+91 70460 07222",
  tel: "+917046007222",
} as const;

export const FEST_CONFIG = {
  name: "Damru '26",
  fullName: "Damru '26 – The Royal Cultural Extravaganza",
  tagline: "The Royal Cultural Extravaganza",
  theme: "Rajasthani Royal Heritage",
  domain: "www.damrufest.in",
  canonicalUrl: SITE_URL,
  siteUrl: SITE_URL,
  instagramUrl: "https://www.instagram.com/damru.fest/",
  description:
    "Damru '26: The Rajasthani royal cultural fest of Rishihood University, Sonipat on 28–29 Nov 2026. Featuring music, dance, theatre, fashion, literature, hackathons, and esports. Register on Unstop!",
} as const;

export const FEST_DATES = {
  /** ISO 8601 with IST (+05:30) offset for schema and programmatic date parsing */
  startDate: "2026-11-28T10:00:00+05:30",
  endDate: "2026-11-29T22:00:00+05:30",
  countdownDeadline: "2026-11-28T00:00:00+05:30",
  /** Compact human-readable dates */
  formattedDates: "28–29 Nov 2026",
  /** Full human-readable dates */
  formattedDatesFull: "28–29 November 2026",
  /** Date format used in footer */
  footerDates: "28 — 29 Nov, 2026",
  /** Subtitle string displayed inside the SiteLoader component */
  loaderSubText: "Damru · 28–29 Nov 2026",
  /** Countdown subtitle display */
  countdownDisplay: "28th of november 2026",
} as const;

export const FEST_VENUE = {
  name: "Rishihood University",
  streetAddress: "NH-44 (GT Road)",
  addressLocality: "Sonipat",
  addressRegion: "Haryana",
  postalCode: "131021",
  addressCountry: "IN",
  fullAddress: "NH-44 (GT Road), Sonipat, Delhi NCR, Haryana, India – 131021",
  heroTagline: "Rishihood University, Sonipat · 28–29 Nov 2026",
} as const;

export const FEST_ORGANIZER = {
  name: "Rishihood University",
  url: "https://rishihood.edu.in",
} as const;

