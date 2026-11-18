import { FEST_DATES, FEST_VENUE } from "@/lib/fest";

/**
 * The General Pass: what the home page section and the /general-pass page show, and the price the server charges.
 * The server always charges `price` from here and never an amount sent by the browser, so this is the one place to
 * change it.
 */
export const GENERAL_PASS = {
  id: "general",
  name: "General Pass",
  /** in rupees */
  price: 800,
  /** the "was" price shown struck through beside it (display only: every charge uses `price`) */
  was: 1000,
  /** how long an unpaid order waits for its payment before the status page closes it */
  holdMinutes: 5,
  /** how the pass is listed as a product (the General Pass page and the policy pages, for Cashfree's review) */
  product: "Fest Day Pass: 2 days, all-fest access",
  description: `Entry for one person to Damru '26 on both days, ${FEST_DATES.formattedDates}, with access to all fest events, stage shows and performances.`,
  validity: `2 days (${FEST_DATES.formattedDates})`,
  perks: [
    `Entry to Damru '26 on both days, ${FEST_DATES.formattedDates}`,
    "Access to all fest events, competitions and workshops",
    "The evening stage shows and performances",
    `At ${FEST_VENUE.name}, ${FEST_VENUE.addressLocality}`,
  ],
} as const;

export const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The General Pass price after a coupon's discount, in whole rupees. The server charges this, never a browser's figure. */
export const discountedPrice = (discountPct: number) => Math.round((GENERAL_PASS.price * (100 - discountPct)) / 100);
