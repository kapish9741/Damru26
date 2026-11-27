import { r2 } from "@/lib/r2";
// Event data for DAMRU '26 — titles, venues, categories, prize pools and poster images.
// Dates and timings are NOT yet confirmed by the organisers; they are intentionally omitted.

export type EventCategory =
  | "Music"
  | "Dance"
  | "Theatre"
  | "Fashion"
  | "MUN"
  | "Tech & Business"
  | "Esports";

export interface FestEvent {
  id: string;
  title: string;
  category: EventCategory;
  blurb: string;
  venue: string;
  prizePool?: string;
  /** Path under /public, e.g. "/assets/events 2/bgmi.png". Placeholder shown when omitted. */
  image?: string;
  /** The event's registration page (Unstop). */
  register?: string;
}

/** The link props for an event's "Register Now": its registration page with UTM tracking in a new tab, or the old placeholder. */
export function registerLink(event: FestEvent) {
  if (!event.register) {
    return { href: "#register" };
  }

  try {
    const url = new URL(event.register);
    url.searchParams.set("utm_source", "damrufest.in");
    url.searchParams.set("utm_medium", "website");
    url.searchParams.set("utm_campaign", "damru26");
    url.searchParams.set("utm_content", event.id);

    return {
      href: url.toString(),
      target: "_blank",
      rel: "noopener noreferrer",
    };
  } catch {
    return {
      href: event.register,
      target: "_blank",
      rel: "noopener noreferrer",
    };
  }
}

export const EVENT_CATEGORIES: EventCategory[] = [
  "Music",
  "Dance",
  "Theatre",
  "Fashion",
  "MUN",
  "Tech & Business",
  "Esports",
];

export const EVENTS: FestEvent[] = [
  // ── Music ──────────────────────────────────────────────────────────
  {
    id: "sur-darbaar",
    title: "Sur Darbaar: Solo Singing",
    register: "https://unstop.com/p/sur-darbaar-solo-singing-damru26-rishihood-university-1775376",
    category: "Music",
    blurb: "Soulful solo vocal performances spanning classical ragas, soulful ghazals, and timeless folk melodies.",
    venue: "Main Auditorium",
    prizePool: "₹15,000",
    image: r2("/assets/events-2/sur darbar.webp"),
  },
  {
    id: "shabd-sangram",
    title: "Shabd Sangram: Rap Battle",
    register: "https://unstop.com/p/shabd-sangram-rap-battle-damru26-rishihood-university-1789655",
    category: "Music",
    blurb: "Hard-hitting bar-for-bar lyrical warfare, rhythm, and flow in the ultimate rap battle faceoff.",
    venue: "Basketball Court",
    prizePool: "₹15,000",
    image: r2("/assets/events-2/shabd sangram.webp"),
  },
  {
    id: "bandish-breakouts",
    title: "Bandish Breakouts: Battle of Bands",
    register: "https://unstop.com/p/bandish-breakouts-battle-of-bands-damru26-rishihood-university-1774433",
    category: "Music",
    blurb: "Electrifying live band showdowns where rhythm, riffs, and raw energy collide on the main stage.",
    venue: "Main Stage",
    prizePool: "₹40,000",
    image: r2("/assets/events-2/bandish breakouts.webp"),
  },

  // ── Dance ──────────────────────────────────────────────────────────
  {
    id: "one-take",
    title: "One Take: Solo Dance",
    register: "https://unstop.com/p/one-take-solo-dance-damru26-rishihood-university-1774410",
    category: "Dance",
    blurb: "One spotlight, one track, no second takes. High-energy solo dance performance across versatile styles.",
    venue: "Main Auditorium",
    prizePool: "₹15,000",
    image: r2("/assets/events-2/one take solo dance.webp"),
  },
  {
    id: "take-over",
    title: "Take Over: Group Dance",
    register: "https://unstop.com/events/takeover-group-dance-damru26-rishihood-university-1796341",
    category: "Dance",
    blurb: "Crews take the stage with synchronised choreography, explosive energy, and jaw-dropping formations.",
    venue: "Main Auditorium",
    prizePool: "₹35,000",
    image: r2("/assets/events-2/take over group dance.webp"),
  },
  {
    id: "collision",
    title: "Collision: Street Dance Off",
    register: "https://unstop.com/p/collision-street-dance-damru26-rishihood-university-1774426",
    category: "Dance",
    blurb: "Fierce 1v1 and crew dance battles in popping, locking, breaking, and electric hip-hop cyphers.",
    venue: "Basketball Court",
    prizePool: "₹25,000",
    image: r2("/assets/events-2/collition.webp"),
  },

  // ── Theatre ────────────────────────────────────────────────────────
  {
    id: "banjare",
    title: "Banjare: Nukkad Natak",
    register: "https://unstop.com/p/banjaree-nukkad-natak-damru26-rishihood-university-1775380",
    category: "Theatre",
    blurb: "An evocative street-theatre performance depicting nomadic spirit, folklore, and poignant tales.",
    venue: "Atrium",
    prizePool: "₹25,000",
    image: r2("/assets/events-2/banjare.webp"),
  },
  {
    id: "kathputli",
    title: "Kathputli: Stage Play",
    register: "https://unstop.com/p/kathputli-stage-play-damru26-rishihood-university-1775378",
    category: "Theatre",
    blurb: "A grand dramatic stage play weaving cultural stories and emotions through the art of theatre.",
    venue: "Main Auditorium",
    prizePool: "₹15,000",
    image: r2("/assets/events-2/kathputli.webp"),
  },

  // ── Fashion ────────────────────────────────────────────────────────
  {
    id: "shahi-libaas",
    title: "Shahi Libaas: Fashion Show",
    register: "https://unstop.com/p/fashion-show-damru26-rishihood-university-1775382",
    category: "Fashion",
    blurb: "Damru's signature runway spectacle blending royal Rajasthani heritage with modern haute couture.",
    venue: "Main Stage",
    prizePool: "₹50,000",
    image: r2("/assets/events-2/shahi libas.webp"),
  },

  // ── MUN ────────────────────────────────────────────────────────────
  {
    id: "draven",
    title: "Draven: MUN",
    register: "https://unstop.com/p/draven-mun-2026-damru26-rishihood-university-1779726",
    category: "MUN",
    blurb: "Model United Nations diplomacy simulation debating geopolitical crises and passing historic resolutions.",
    venue: "Conference Hall",
    prizePool: "₹40,000",
    image: r2("/assets/events-2/draven.webp"),
  },

  // ── Tech & Business ───────────────────────────────────────────────
  {
    id: "caffeine-code",
    title: "Caffeine Code: Hackathon",
    register: "https://unstop.com/p/caffeine-code-damru26-rishihood-university-1779656",
    category: "Tech & Business",
    blurb: "An intense, caffeine-fuelled hackathon challenging teams to build, break, and ship under pressure.",
    venue: "Library",
    prizePool: "₹40,000",
    image: r2("/assets/events-2/caffeine.webp"),
  },
  {
    id: "clone-and-conquer",
    title: "Clone & Conquer: Hackathon",
    register: "https://unstop.com/p/clone-and-conquer-damru26-rishihood-university-1786774",
    category: "Tech & Business",
    blurb: "Clone, customise, and conquer — teams race to replicate and improve real-world apps in record time.",
    venue: "TBD",
    prizePool: "₹15,000",
    image: r2("/assets/events-2/clone and conq.webp"),
  },

  {
    id: "founders-on-the-loose",
    title: "Founders on the Loose",
    register: "https://unstop.com/p/founders-on-the-loose-damru26-rishihood-university-1786772",
    category: "Tech & Business",
    blurb: "Visionary founders take the stage to share untold stories, bold pivots, and hard-won entrepreneurial lessons.",
    venue: "Mini Auditorium",
    prizePool: "₹10,000",
    image: r2("/assets/events-2/founders on the loose.webp"),
  },
  {
    id: "tinder-startups",
    title: "Tinder for Startups",
    register: "https://unstop.com/p/tinder-for-startups-damru26-rishihood-university-1786771",
    category: "Tech & Business",
    blurb: "Fast-paced networking and pitch deck speed-dating connecting budding founders and ideas.",
    venue: "Mini Auditorium",
    prizePool: "₹10,000",
    image: r2("/assets/events-2/tinder for startups.webp"),
  },
  // ── Esports ───────────────────────────────────────────────────────
  {
    id: "bgmi",
    title: "BGMI",
    register: "https://unstop.com/p/bgmi-damru26-rishihood-university-1779177",
    category: "Esports",
    blurb: "The ultimate Battlegrounds Mobile India squad showdown battling for zone dominance and campus supremacy.",
    venue: "4th + 5th Floor, A Block",
    prizePool: "₹40,000",
    image: r2("/assets/events-2/bgmi.webp"),
  },
  {
    id: "real-cricket",
    title: "Real Cricket",
    register: "https://unstop.com/p/real-cricket-championship-damru26-rishihood-university-1779413",
    category: "Esports",
    blurb: "Premier virtual cricket tournament bringing tactical masterclasses and thrilling finishes.",
    venue: "4th + 5th Floor, A Block",
    prizePool: "₹5,000",
    image: r2("/assets/events-2/real cricket.webp"),
  },
  {
    id: "eafc-26",
    title: "EAFC 26",
    register: "https://unstop.com/p/eafc-26-damru26-rishihood-university-1779589",
    category: "Esports",
    blurb: "Head-to-head EA Sports FC tournament testing tactical precision, skill moves, and nerves of steel.",
    venue: "4th + 5th Floor, A Block",
    prizePool: "₹10,000",
    image: r2("/assets/events-2/eafc.webp"),
  },
];

/**
 * The posters' `sizes` in the events book (open spread, lg and up) and in the phone card stack, shared with the book's
 * cache warm-up so it fetches the same resized files the pages show.
 */
export const SPREAD_POSTER_SIZES = "(max-width: 1024px) 40vw, 255px";
export const MOBILE_POSTER_SIZES = "(max-width: 640px) 70vw, 255px";
