import { FEST_DATES, FEST_VENUE } from "@/lib/fest";

/*
 * The passes on sale: what the home page section and the /general-pass page show, and the prices the server charges.
 * The server always charges a pass's `price` from here and never an amount sent by the browser, so this is the one place
 * to change them.
 *
 * `general` (both days) was the only pass at first: its id, its order prefix and its rows in pass_orders stay as they
 * were, so orders made before the day passes existed read exactly as before. Every order is tagged in Cashfree with its
 * pass's id (order_tags.pass) and its order ID starts with the pass's `orderPrefix` (a free pass has no Cashfree order,
 * so the prefix is how its status page knows which pass it is).
 */

const [DAY1_DATE, DAY2_DATE] = ["28 Nov 2026", "29 Nov 2026"] as const;

const venue = `At ${FEST_VENUE.name}, ${FEST_VENUE.addressLocality}`;

export const PASSES = {
  general: {
    id: "general",
    name: "General Pass",
    /** the short name used beside the other passes */
    short: "Both days",
    /** in rupees */
    price: 800,
    /** the "was" price shown struck through beside it (display only: every charge uses `price`) */
    was: 1000,
    orderPrefix: "damru_gp_",
    /** how the pass is listed as a product (the General Pass page and the policy pages, for Cashfree's review) */
    product: "Fest Day Pass: 2 days, all-fest access",
    days: "Both days",
    description: `Entry for one person to Damru '26 on both days, ${FEST_DATES.formattedDates}, with access to all fest events, stage shows and performances.`,
    validity: `2 days (${FEST_DATES.formattedDates})`,
    perks: [
      `Entry to Damru '26 on both days, ${FEST_DATES.formattedDates}`,
      "Access to all fest events, competitions and workshops",
      "The evening stage shows and performances",
      venue,
    ],
  },
  day1: {
    id: "day1",
    name: "General Pass: Day 1",
    short: "Day 1",
    price: 400,
    was: 500,
    orderPrefix: "damru_d1_",
    product: "Fest Day Pass: Day 1, all-fest access",
    days: "Day 1",
    description: `Entry for one person to Damru '26 on Day 1, ${DAY1_DATE}, with access to all of that day's fest events, stage shows and performances.`,
    validity: `1 day (${DAY1_DATE})`,
    perks: [`Entry to Damru '26 on Day 1, ${DAY1_DATE}`, "Access to all of Day 1's events, competitions and workshops", "Day 1's evening stage show", venue],
  },
  day2: {
    id: "day2",
    name: "General Pass: Day 2",
    short: "Day 2",
    price: 600,
    was: 800,
    orderPrefix: "damru_d2_",
    product: "Fest Day Pass: Day 2, all-fest access",
    days: "Day 2",
    description: `Entry for one person to Damru '26 on Day 2, ${DAY2_DATE}, with access to all of that day's fest events, stage shows and performances.`,
    validity: `1 day (${DAY2_DATE})`,
    perks: [`Entry to Damru '26 on Day 2, ${DAY2_DATE}`, "Access to all of Day 2's events, competitions and workshops", "Day 2's evening stage show", venue],
  },
} as const;

export type PassId = keyof typeof PASSES;
export type Pass = (typeof PASSES)[PassId];

/** In the order they are shown: the cheapest first, the both-days pass last. */
export const PASS_LIST: readonly Pass[] = [PASSES.day1, PASSES.day2, PASSES.general];

/** The both-days pass (the original General Pass). */
export const GENERAL_PASS = PASSES.general;

/** Said on every pass, the checkout and both policy pages: a paid pass is not refunded (data/legal.ts has the exceptions). */
export const NON_REFUNDABLE = "Non-refundable: the amount paid for a pass is not refunded.";

/** How long an unpaid order waits for its payment before the status page closes it (every pass). */
export const HOLD_MINUTES = 5;

/** A pass by its id (from a request, a Cashfree tag or the database), or null if there is none. */
export const getPass = (id: unknown): Pass | null => (typeof id === "string" && Object.hasOwn(PASSES, id) ? PASSES[id as PassId] : null);

/** The pass an order ID belongs to, from its prefix, or null. */
export const passForOrderId = (orderId: string): Pass | null => PASS_LIST.find((p) => orderId.startsWith(p.orderPrefix)) ?? null;

export const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** A pass's price after a coupon's discount, in whole rupees. The server charges this, never a browser's figure. */
export const discountedPrice = (discountPct: number, pass: Pass = GENERAL_PASS) => Math.round((pass.price * (100 - discountPct)) / 100);
