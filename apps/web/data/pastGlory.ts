/**
 * The timeline on each Past Glory door page. Add, remove or reword entries here: the page builds its cards, nodes and
 * narration from these lists. `image` is a path under /public (the fest photos stand in for now) and fills the whole
 * card; a missing image leaves the maroon gradient. The headings and one-liners are placeholders for the real events.
 */
export interface GloryEvent {
  /** The small pill on the card: the edition's year. */
  year: string;
  title: string;
  /** One line under the heading. */
  description: string;
  image: string;
  narration: string;
}

type Base = Omit<GloryEvent, "year" | "narration">;

const IMG = "/pastglory/pastgalleryimages/";
const BASE: Base[] = [
  { title: "Banjare", description: "A wandering-spirit showcase of folk music, colour and dance.", image: `${IMG}Damru Day 2 Nov 30 2025 (2).webp` },
  { title: "Collision", description: "Where bands, beats and big energy crash into one unforgettable night.", image: `${IMG}Damru Fest 2.0 Nov 29 2025 (17).webp` },
  { title: "Dharohar", description: "A celebration of heritage, craft and the stories we carry forward.", image: `${IMG}Damru Day 2 Nov 30 2025 (15).webp` },
  { title: "Draven", description: "The dark, dramatic stage battle that kept the crowd on its feet.", image: `${IMG}Damru Fest 2.0 Nov 29 2025 (12).webp` },
  { title: "Fashion Show", description: "Royal couture walks the runway in a blaze of Rajasthani colour.", image: `${IMG}Damru Day 2 Nov 30 2025 (10).webp` },
  { title: "FC 26", description: "Thumbs, tactics and a roaring crowd in the football gaming showdown.", image: `${IMG}Damru Fest 2.0 Nov 29 2025 (13).webp` },
  { title: "One Take", description: "One stage, one shot, and no second chances for the bravest performers.", image: `${IMG}Damru Day 2 Nov 30 2025 (4).webp` },
  { title: "Real Cricket", description: "The campus cricket face-off, played with pride and plenty of noise.", image: `${IMG}Damru Fest 2.0 Nov 29 2025 (14).webp` },
  { title: "Shabd Sangram", description: "A battle of words where poets and speakers duel for the crown.", image: `${IMG}Damru Day 2 Nov 30 2025 (6).webp` },
  { title: "Sur Darbar", description: "An evening of classical and soulful singing fit for a royal court.", image: `${IMG}Damru Fest 2.0 Nov 29 2025 (6).webp` },
  { title: "Tinder", description: "A playful matchmaking game that had the whole campus laughing.", image: `${IMG}Damru Day 2 Nov 30 2025 (18).webp` },
  { title: "Kathputli", description: "The puppet theatre that gave the festival its voice and its charm.", image: `${IMG}Damru Fest 2.0 Nov 29 2025 (23).webp` },
];

const forYear = (year: 2024 | 2025): GloryEvent[] =>
  BASE.map((e) => ({ ...e, year: String(year), narration: `${e.title}. ${e.description}` }));

/** Both editions start with the same placeholder events: replace each list with that year's own glories. */
export const PAST_GLORY: Record<2024 | 2025, GloryEvent[]> = {
  2024: forYear(2024),
  2025: forYear(2025),
};
