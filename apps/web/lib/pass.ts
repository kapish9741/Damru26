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
  price: 999,
  /** how long an unpaid order waits for its payment before the status page closes it */
  holdMinutes: 5,
  perks: [
    `Entry to Damru '26 on both days, ${FEST_DATES.formattedDates}`,
    "The evening stage shows and performances",
    "Open events, stalls and the campus dressed as a palace",
    `At ${FEST_VENUE.name}, ${FEST_VENUE.addressLocality}`,
  ],
} as const;

export const formatRupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
