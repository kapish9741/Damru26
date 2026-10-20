// PLACEHOLDER DATA — replace titles, times, venues and dates with the real schedule.
// Events are listed in running order (day, then time); the procession follows this order.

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
  day: 1 | 2 | 3;
  time: string;
  venue: string;
  /** Path under /public, e.g. "/events/raag-rajwada.jpg". Placeholder shown when omitted. */
  image?: string;
}

// Dates are assumed from the 27 Nov countdown target; confirm with the organisers.
export const DAYS: { day: 1 | 2 | 3; label: string; date: string }[] = [
  { day: 1, label: "Day 1", date: "27 Nov" },
  { day: 2, label: "Day 2", date: "28 Nov" },
  { day: 3, label: "Day 3", date: "29 Nov" },
];

export const EVENT_CATEGORIES: EventCategory[] = [
  "Music",
  "Dance",
  "Theatre",
  "Art",
  "Literary",
  "Tech",
];

export const EVENTS: FestEvent[] = [
  {
    id: "raag-rajwada",
    title: "Raag Rajwada",
    category: "Music",
    blurb: "An evening of folk and classical music by the lamps of the courtyard.",
    day: 1,
    time: "6:00 PM",
    venue: "Main Stage",
  },
  {
    id: "ghoomar-nights",
    title: "Ghoomar Nights",
    category: "Dance",
    blurb: "Swirling skirts and bright odhnis. The royal dance, performed live.",
    day: 1,
    time: "8:00 PM",
    venue: "Open Air Arena",
  },
  {
    id: "gulabi-canvas",
    title: "Gulabi Canvas",
    category: "Art",
    blurb: "Live miniature painting and a wall-mural jam in every shade of pink.",
    day: 2,
    time: "11:00 AM",
    venue: "Art Quad",
  },
  {
    id: "kathputli-katha",
    title: "Kathputli Katha",
    category: "Theatre",
    blurb: "Stories told through string puppets, the way Rajasthan has told them for centuries.",
    day: 2,
    time: "5:00 PM",
    venue: "Amphitheatre",
  },
  {
    id: "mehfil-e-shayari",
    title: "Mehfil-e-Shayari",
    category: "Literary",
    blurb: "Poets, storytellers and open-mic voices share one low-lit room.",
    day: 2,
    time: "7:30 PM",
    venue: "Library Lawns",
  },
  {
    id: "hack-the-haveli",
    title: "Hack the Haveli",
    category: "Tech",
    blurb: "A 24-hour build-athon where every problem statement is about heritage.",
    day: 3,
    time: "10:00 AM",
    venue: "Innovation Lab",
  },
  {
    id: "nukkad-natak",
    title: "Nukkad Natak",
    category: "Theatre",
    blurb: "Street plays with sharp scripts and no stage to hide behind.",
    day: 3,
    time: "4:00 PM",
    venue: "Central Plaza",
  },
  {
    id: "battle-of-bands",
    title: "Battle of Bands",
    category: "Music",
    blurb: "Campus bands go head to head for the loudest night of the fest.",
    day: 3,
    time: "6:30 PM",
    venue: "Main Stage",
  },
  {
    id: "turban-and-tales",
    title: "Turban & Tales",
    category: "Dance",
    blurb: "A procession of folk dances from across Rajasthan, ending in the finale.",
    day: 3,
    time: "8:30 PM",
    venue: "Open Air Arena",
  },
];
