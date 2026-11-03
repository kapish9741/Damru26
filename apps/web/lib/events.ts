import { r2 } from "@/lib/r2";
// Event data for DAMRU '26 — titles, venues, categories, prize pools and poster images.
// Dates and timings are NOT yet confirmed by the organisers; they are intentionally omitted.

export type EventCategory =
  | "Music"
  | "Dance"
  | "Theatre"
  | "Art"
  | "Literary"
  | "Tech"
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

/** The link props for an event's "Register Now": its registration page in a new tab, or the old placeholder. */
export function registerLink(event: FestEvent) {
  return event.register
    ? { href: event.register, target: "_blank", rel: "noopener noreferrer" }
    : { href: "#register" };
}

export const EVENT_CATEGORIES: EventCategory[] = [
  "Music",
  "Dance",
  "Theatre",
  "Art",
  "Literary",
  "Tech",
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
    image: r2("/assets/events%202/sur%20darbar.png"),
  },
  {
    id: "shabd-sangram",
    title: "Shabd Sangram: Rap Battle",
    register: "https://unstop.com/p/shabd-sangram-rap-battle-damru26-rishihood-university-1789655",
    category: "Music",
    blurb: "Hard-hitting bar-for-bar lyrical warfare, rhythm, and flow in the ultimate rap battle faceoff.",
    venue: "Basketball Court",
    prizePool: "₹15,000",
    image: r2("/assets/events%202/shabd%20sangram.png"),
  },
  {
    id: "bandish-breakouts",
    title: "Bandish Breakouts: Battle of Bands",
    register: "https://unstop.com/p/bandish-breakouts-battle-of-bands-damru26-rishihood-university-1774433",
    category: "Music",
    blurb: "Electrifying live band showdowns where rhythm, riffs, and raw energy collide on the main stage.",
    venue: "Main Stage",
    prizePool: "₹40,000",
    image: r2("/assets/events%202/bandish%20breakouts.png"),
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
    image: r2("/assets/events%202/one%20take%20solo%20dance.png"),
  },
  {
    id: "take-over",
    title: "Take Over: Group Dance",
    register: "https://unstop.com/p/takeover-group-dance-damru26-rishihood-university-1774421",
    category: "Dance",
    blurb: "Crews take the stage with synchronised choreography, explosive energy, and jaw-dropping formations.",
    venue: "Main Auditorium",
    prizePool: "₹35,000",
    image: r2("/assets/events%202/take%20over%20group%20dance.png"),
  },
  {
    id: "collision",
    title: "Collision: Street Dance Off",
    register: "https://unstop.com/p/collision-street-dance-damru26-rishihood-university-1774426",
    category: "Dance",
    blurb: "Fierce 1v1 and crew dance battles in popping, locking, breaking, and electric hip-hop cyphers.",
    venue: "Basketball Court",
    prizePool: "₹25,000",
    image: r2("/assets/events%202/collition.png"),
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
    image: r2("/assets/events%202/banjare.png"),
  },
  {
    id: "kathputli",
    title: "Kathputli: Stage Play",
    register: "https://unstop.com/p/kathputli-stage-play-damru26-rishihood-university-1775378",
    category: "Theatre",
    blurb: "A grand dramatic stage play weaving cultural stories and emotions through the art of theatre.",
    venue: "Main Auditorium",
    prizePool: "₹15,000",
    image: r2("/assets/events%202/kathputli.png"),
  },

  // ── Art ────────────────────────────────────────────────────────────
  {
    id: "shahi-libaas",
    title: "Shahi Libaas: Fashion Show",
    register: "https://unstop.com/p/fashion-show-damru26-rishihood-university-1775382",
    category: "Art",
    blurb: "Damru's signature runway spectacle blending royal Rajasthani heritage with modern haute couture.",
    venue: "Main Stage",
    prizePool: "₹50,000",
    image: r2("/assets/events%202/shahi%20libas.png"),
  },

  // ── Literary / Entrepreneurship ────────────────────────────────────
  {
    id: "draven",
    title: "Draven: MUN",
    register: "https://unstop.com/p/draven-mun-2026-damru26-rishihood-university-1779726",
    category: "Literary",
    blurb: "Model United Nations diplomacy simulation debating geopolitical crises and passing historic resolutions.",
    venue: "Conference Hall",
    prizePool: "₹40,000",
    image: r2("/assets/events%202/draven.png"),
  },
  {
    id: "founders-on-the-loose",
    title: "Founders on the Loose",
    register: "https://unstop.com/p/founders-on-the-loose-damru26-rishihood-university-1786772",
    category: "Literary",
    blurb: "Visionary founders take the stage to share untold stories, bold pivots, and hard-won entrepreneurial lessons.",
    venue: "Mini Auditorium",
    prizePool: "₹10,000",
    image: r2("/assets/events%202/founders%20on%20the%20loose.png"),
  },
  {
    id: "tinder-startups",
    title: "Tinder for Startups",
    register: "https://unstop.com/p/tinder-for-startups-damru26-rishihood-university-1786771",
    category: "Literary",
    blurb: "Fast-paced networking and pitch deck speed-dating connecting budding founders and ideas.",
    venue: "Mini Auditorium",
    prizePool: "₹10,000",
    image: r2("/assets/events%202/tinder%20for%20startups.png"),
  },

  // ── Tech ──────────────────────────────────────────────────────────
  {
    id: "caffeine-code",
    title: "Caffeine Code: Hackathon",
    register: "https://unstop.com/p/caffeine-code-damru26-rishihood-university-1779656",
    category: "Tech",
    blurb: "An intense, caffeine-fuelled hackathon challenging teams to build, break, and ship under pressure.",
    venue: "Library",
    prizePool: "₹40,000",
    image: r2("/assets/events%202/caffeine.png"),
  },
  {
    id: "clone-and-conquer",
    title: "Clone & Conquer: Hackathon",
    register: "https://unstop.com/p/clone-and-conquer-damru26-rishihood-university-1786774",
    category: "Tech",
    blurb: "Clone, customise, and conquer — teams race to replicate and improve real-world apps in record time.",
    venue: "TBD",
    prizePool: "₹15,000",
    image: r2("/assets/events%202/clone%20and%20conq.png"),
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
    image: r2("/assets/events%202/bgmi.png"),
  },
  {
    id: "real-cricket",
    title: "Real Cricket",
    register: "https://unstop.com/p/real-cricket-championship-damru26-rishihood-university-1779413",
    category: "Esports",
    blurb: "Premier virtual cricket tournament bringing tactical masterclasses and thrilling finishes.",
    venue: "4th + 5th Floor, A Block",
    prizePool: "₹5,000",
    image: r2("/assets/events%202/real%20cricket.png"),
  },
  {
    id: "eafc-26",
    title: "EAFC 26",
    register: "https://unstop.com/p/eafc-26-damru26-rishihood-university-1779589",
    category: "Esports",
    blurb: "Head-to-head EA Sports FC tournament testing tactical precision, skill moves, and nerves of steel.",
    venue: "4th + 5th Floor, A Block",
    prizePool: "₹10,000",
    image: r2("/assets/events%202/eafc.png"),
  },
];
