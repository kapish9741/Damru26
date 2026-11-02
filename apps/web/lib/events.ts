// Event data for DAMRU '26 — titles, venues, categories and poster images.
// Dates and timings are NOT yet confirmed by the organisers; they are intentionally omitted.

export type EventCategory =
  | "Music"
  | "Dance"
  | "Theatre"
  | "Art"
  | "Literary"
  | "Tech";

export interface FestEvent {
  id: string;
  title: string;
  category: EventCategory;
  blurb: string;
  venue: string;
  /** Path under /public, e.g. "/assets/events/BGMI.webp". Placeholder shown when omitted. */
  image?: string;
}

export const EVENT_CATEGORIES: EventCategory[] = [
  "Music",
  "Dance",
  "Theatre",
  "Art",
  "Literary",
  "Tech",
];

export const EVENTS: FestEvent[] = [
  // ── Music ──────────────────────────────────────────────────────────
  {
    id: "sur-darbaar",
    title: "Sur Darbaar: Solo Singing",
    category: "Music",
    blurb: "Soulful solo vocal performances spanning classical ragas, soulful ghazals, and timeless folk melodies.",
    venue: "Main Auditorium",
    image: "/assets/events%202/sur%20darbar.png",
  },
  {
    id: "shabd-sangram",
    title: "Shabd Sangram: Rap Battle",
    category: "Music",
    blurb: "Hard-hitting bar-for-bar lyrical warfare, rhythm, and flow in the ultimate rap battle faceoff.",
    venue: "Basketball Court",
    image: "/assets/events%202/shabd%20sangram.png",
  },
  {
    id: "bandish-breakouts",
    title: "Bandish Breakouts: Battle of Bands",
    category: "Music",
    blurb: "Electrifying live band showdowns where rhythm, riffs, and raw energy collide on the main stage.",
    venue: "Main Stage",
    image: "/assets/events%202/bandish%20breakouts.png",
  },

  // ── Dance ──────────────────────────────────────────────────────────
  {
    id: "one-take",
    title: "One Take: Solo Dance",
    category: "Dance",
    blurb: "One spotlight, one track, no second takes. High-energy solo dance performance across versatile styles.",
    venue: "Main Auditorium",
    image: "/assets/events%202/one%20take%20solo%20dance.png",
  },
  {
    id: "take-over",
    title: "Take Over: Group Dance",
    category: "Dance",
    blurb: "Crews take the stage with synchronised choreography, explosive energy, and jaw-dropping formations.",
    venue: "Main Auditorium",
    image: "/assets/events%202/take%20over%20group%20dance.png",
  },
  {
    id: "collision",
    title: "Collision: Street Dance Off",
    category: "Dance",
    blurb: "Fierce 1v1 and crew dance battles in popping, locking, breaking, and electric hip-hop cyphers.",
    venue: "Basketball Court",
    image: "/assets/events%202/collition.png",
  },

  // ── Theatre ────────────────────────────────────────────────────────
  {
    id: "banjare",
    title: "Banjare: Nukkad Natak",
    category: "Theatre",
    blurb: "An evocative street-theatre performance depicting nomadic spirit, folklore, and poignant tales.",
    venue: "Atrium",
    image: "/assets/events%202/banjare.png",
  },
  {
    id: "kathputli",
    title: "Kathputli: Stage Play",
    category: "Theatre",
    blurb: "A grand dramatic stage play weaving cultural stories and emotions through the art of theatre.",
    venue: "Main Auditorium",
    image: "/assets/events%202/kathputli.png",
  },

  // ── Tech / Gaming ─────────────────────────────────────────────────
  {
    id: "bgmi",
    title: "BGMI",
    category: "Tech",
    blurb: "The ultimate Battlegrounds Mobile India squad showdown battling for zone dominance and campus supremacy.",
    venue: "4th + 5th Floor, A Block",
    image: "/assets/events%202/bgmi.png",
  },
  {
    id: "real-cricket-24",
    title: "Real Cricket 24",
    category: "Tech",
    blurb: "Premier virtual cricket tournament bringing tactical masterclasses and thrilling finishes.",
    venue: "4th + 5th Floor, A Block",
    image: "/assets/events%202/real%20cricket.png",
  },
  {
    id: "eafc-26",
    title: "EAFC 26",
    category: "Tech",
    blurb: "Head-to-head EA Sports FC tournament testing tactical precision, skill moves, and nerves of steel.",
    venue: "4th + 5th Floor, A Block",
    image: "/assets/events%202/eafc.png",
  },
  {
    id: "caffeine-code",
    title: "Caffeine Code: Hackathon",
    category: "Tech",
    blurb: "An intense, caffeine-fuelled hackathon challenging teams to build, break, and ship under pressure.",
    venue: "Library",
    image: "/assets/events%202/caffeine.png",
  },
  {
    id: "clone-and-conquer",
    title: "Clone-and-Conquer Hackathon",
    category: "Tech",
    blurb: "Clone, customise, and conquer — teams race to replicate and improve real-world apps in record time.",
    venue: "TBD",
    image: "/assets/events%202/clone%20and%20conq.png",
  },

  // ── Literary / Entrepreneurship ────────────────────────────────────
  {
    id: "founder-on-the-loose",
    title: "Founder on the Loose",
    category: "Literary",
    blurb: "Visionary founders take the stage to share untold stories, bold pivots, and hard-won entrepreneurial lessons.",
    venue: "Mini Auditorium",
    image: "/assets/events%202/founders%20on%20the%20loose.png",
  },
  {
    id: "tinder-startups",
    title: "Tinder for Startups",
    category: "Literary",
    blurb: "Fast-paced networking and pitch deck speed-dating connecting budding founders and ideas.",
    venue: "Mini Auditorium",
    image: "/assets/events%202/tinder%20for%20startups.png",
  },
];
