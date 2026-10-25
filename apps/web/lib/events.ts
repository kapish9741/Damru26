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
    id: "sur-darbar",
    title: "Sur Darbar",
    category: "Music",
    blurb: "Soulful solo vocal performances spanning classical ragas, soulful ghazals, and timeless folk melodies.",
    day: 2,
    time: "5:30 PM",
    venue: "Central Courtyard",
    image: "/assets/events/Sur%20darbar.png",
  },
  {
    id: "shabd-sangram",
    title: "Shabd Sangram",
    category: "Music",
    blurb: "Hard-hitting bar-for-bar lyrical warfare, rhythm, and flow in the ultimate rap battle faceoff.",
    day: 3,
    time: "6:00 PM",
    venue: "Underground Stage",
    image: "/assets/events/Shabd%20sangram.png",
  },
  {
    id: "dharohar",
    title: "Dharohar",
    category: "Dance",
    blurb: "Swirling ghagras, pulsating dhols, and authentic group folk choreography celebrating Rajasthani heritage.",
    day: 2,
    time: "6:30 PM",
    venue: "Open Air Arena",
    image: "/assets/events/Dharohar.png",
  },
  {
    id: "one-tak",
    title: "One Tak",
    category: "Dance",
    blurb: "One spotlight, one track, no second takes. High-energy solo dance performance across versatile styles.",
    day: 2,
    time: "4:00 PM",
    venue: "Open Air Arena",
    image: "/assets/events/ONE%20TAKE.png",
  },
  {
    id: "collision",
    title: "Collision",
    category: "Dance",
    blurb: "Fierce 1v1 and crew dance battles in popping, locking, breaking, and electric hip-hop cyphers.",
    day: 3,
    time: "7:30 PM",
    venue: "Central Plaza",
    image: "/assets/events/Collision.png",
  },
  {
    id: "kathputli",
    title: "Kathputli",
    category: "Theatre",
    blurb: "A grand dramatic stage play weaving cultural stories and emotions through the art of theatre.",
    day: 2,
    time: "3:00 PM",
    venue: "Amphitheatre",
    image: "/assets/events/Kathputli_%20stage%20play.png",
  },
  {
    id: "banjare",
    title: "Banjare",
    category: "Theatre",
    blurb: "An evocative theatrical performance depicting nomadic spirit, folklore, and poignant tales.",
    day: 3,
    time: "5:00 PM",
    venue: "Main Auditorium",
    image: "/assets/events/Banjare.png",
  },
  {
    id: "fashion-show",
    title: "Fashion Show",
    category: "Art",
    blurb: "Damru's signature runway spectacle blending royal Rajasthani heritage with modern haute couture.",
    day: 3,
    time: "8:00 PM",
    venue: "Main Stage",
    image: "/assets/events/FAshion%20Show.png",
  },
  {
    id: "draven",
    title: "Draven",
    category: "Literary",
    blurb: "Model United Nations diplomacy simulation debating geopolitical crises and passing historic resolutions.",
    day: 2,
    time: "10:00 AM",
    venue: "Conference Hall",
    image: "/assets/events/Draven.png",
  },
  {
    id: "bgmi",
    title: "BGMI",
    category: "Tech",
    blurb: "The ultimate Battlegrounds Mobile India squad showdown battling for zone dominance and campus supremacy.",
    day: 2,
    time: "11:00 AM",
    venue: "E-Sports Arena",
    image: "/assets/events/BGMI.png",
  },
  {
    id: "fc26",
    title: "FC26",
    category: "Tech",
    blurb: "Head-to-head EA Sports FC tournament testing tactical precision, skill moves, and nerves of steel.",
    day: 3,
    time: "1:00 PM",
    venue: "Gaming Hub",
    image: "/assets/events/FC%2026.png",
  },
  {
    id: "real-cricket",
    title: "Real Cricket",
    category: "Tech",
    blurb: "Premier virtual cricket tournament bringing tactical masterclasses and thrilling finishes.",
    day: 2,
    time: "2:00 PM",
    venue: "Gaming Hub",
    image: "/assets/events/Real%20Cricket.png",
  },
  {
    id: "tinder-startups",
    title: "Tinder for Startups",
    category: "Tech",
    blurb: "Fast-paced networking and pitch deck speed-dating connecting budding founders and ideas.",
    day: 3,
    time: "3:30 PM",
    venue: "Incubation Center",
    image: "/assets/events/Tinder.png",
  },
];
