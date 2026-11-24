import { r2 } from "@/lib/r2";

// Event data for DAMRU '26 — titles, venues, categories, prize pools, poster images,
// and the Sands of Time festival schedule for 28–29 November 2026.
// Schedule timings are currently the proposed timeline awaiting live organizer lockdown.

export type EventCategory =
  | "Music"
  | "Dance"
  | "Theatre"
  | "Fashion"
  | "MUN"
  | "Tech & Business"
  | "Esports";

export interface FestScheduleSlot {
  id: string;
  eventId: string;
  day: 1 | 2;
  date: string; // ISO format "2026-11-28" | "2026-11-29"
  startTime: string; // "10:00" (24h)
  endTime: string; // "12:30" (24h)
  startTimeMinutes: number; // minutes from midnight
  endTimeMinutes: number; // minutes from midnight
  durationMinutes: number; // duration in minutes
  stageOrRound?: string;
  isTentative?: boolean;
}

export interface FestEvent {
  id: string;
  title: string;
  category: EventCategory;
  blurb: string;
  venue: string;
  prizePool?: string;
  /** Path under /public, e.g. "/assets/events-2/bgmi.webp". Placeholder shown when omitted. */
  image?: string;
  /** The event's registration page (Unstop). */
  register?: string;
  /** Primary schedule slot if single-slotted */
  schedule?: FestScheduleSlot;
}

export interface ScheduledFestEvent extends FestEvent {
  slot: FestScheduleSlot;
  lane?: number;
}

export interface FestivalDayInfo {
  day: 1 | 2;
  date: string;
  title: string;
  subtitle: string;
  dateFormatted: string;
  dayOfWeek: string;
}

export const FESTIVAL_DAYS: FestivalDayInfo[] = [
  {
    day: 1,
    date: "2026-11-28",
    title: "DAY 01 — THE AWAKENING",
    subtitle: "Opening ceremonies, hackathons, battle of bands, and raw energy",
    dateFormatted: "Saturday, 28 Nov 2026",
    dayOfWeek: "Saturday",
  },
  {
    day: 2,
    date: "2026-11-29",
    title: "DAY 02 — THE ROYAL FINALE",
    subtitle: "Championship showdowns, street rap cyphers, and royal fashion gala",
    dateFormatted: "Sunday, 29 Nov 2026",
    dayOfWeek: "Sunday",
  },
];

/** Utility: convert "HH:mm" 24h string to minutes from midnight */
export function timeToMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Utility: convert minutes from midnight to "HH:mm" */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

/** Format 24h string "14:30" to readable 12h "2:30 PM" */
export function formatDisplayTime(time: string): string {
  const [h24 = 0, m = 0] = time.split(":").map(Number);
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

/** Format duration minutes into "1h 30m" or "45m" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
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
    register: "https://unstop.com/p/takeover-group-dance-damru26-rishihood-university-1774421",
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

// ── Sands of Time Festival Schedule (28–29 Nov 2026) ────────────────

export const FESTIVAL_SCHEDULE_SLOTS: FestScheduleSlot[] = [
  // ── DAY 01 — Saturday, 28 Nov 2026 ─────────────────────────────────
  {
    id: "caffeine-code-d1",
    eventId: "caffeine-code",
    day: 1,
    date: "2026-11-28",
    startTime: "10:00",
    endTime: "18:00",
    startTimeMinutes: 600,
    endTimeMinutes: 1080,
    durationMinutes: 480,
    stageOrRound: "Hackathon Day 1 Sprint",
    isTentative: true,
  },
  {
    id: "bgmi-d1",
    eventId: "bgmi",
    day: 1,
    date: "2026-11-28",
    startTime: "10:30",
    endTime: "14:00",
    startTimeMinutes: 630,
    endTimeMinutes: 840,
    durationMinutes: 210,
    stageOrRound: "Squad Qualifiers",
    isTentative: true,
  },
  {
    id: "draven-d1",
    eventId: "draven",
    day: 1,
    date: "2026-11-28",
    startTime: "11:00",
    endTime: "16:30",
    startTimeMinutes: 660,
    endTimeMinutes: 990,
    durationMinutes: 330,
    stageOrRound: "Committee Sessions",
    isTentative: true,
  },
  {
    id: "banjare-d1",
    eventId: "banjare",
    day: 1,
    date: "2026-11-28",
    startTime: "11:30",
    endTime: "13:00",
    startTimeMinutes: 690,
    endTimeMinutes: 780,
    durationMinutes: 90,
    stageOrRound: "Street Play Showcase",
    isTentative: true,
  },
  {
    id: "sur-darbaar-d1",
    eventId: "sur-darbaar",
    day: 1,
    date: "2026-11-28",
    startTime: "12:00",
    endTime: "14:30",
    startTimeMinutes: 720,
    endTimeMinutes: 870,
    durationMinutes: 150,
    stageOrRound: "Solo Vocal Prelims",
    isTentative: true,
  },
  {
    id: "collision-d1",
    eventId: "collision",
    day: 1,
    date: "2026-11-28",
    startTime: "14:00",
    endTime: "16:30",
    startTimeMinutes: 840,
    endTimeMinutes: 990,
    durationMinutes: 150,
    stageOrRound: "Street Dance Battles",
    isTentative: true,
  },
  {
    id: "real-cricket-d1",
    eventId: "real-cricket",
    day: 1,
    date: "2026-11-28",
    startTime: "14:30",
    endTime: "17:30",
    startTimeMinutes: 870,
    endTimeMinutes: 1050,
    durationMinutes: 180,
    stageOrRound: "Championship Knockouts",
    isTentative: true,
  },
  {
    id: "founders-on-the-loose-d1",
    eventId: "founders-on-the-loose",
    day: 1,
    date: "2026-11-28",
    startTime: "15:00",
    endTime: "17:00",
    startTimeMinutes: 900,
    endTimeMinutes: 1020,
    durationMinutes: 120,
    stageOrRound: "Speaker Conclave",
    isTentative: true,
  },
  {
    id: "bandish-breakouts-d1",
    eventId: "bandish-breakouts",
    day: 1,
    date: "2026-11-28",
    startTime: "17:30",
    endTime: "21:30",
    startTimeMinutes: 1050,
    endTimeMinutes: 1290,
    durationMinutes: 240,
    stageOrRound: "Battle of Bands Live Arena",
    isTentative: true,
  },

  // ── DAY 02 — Sunday, 29 Nov 2026 ───────────────────────────────────
  {
    id: "caffeine-code-d2",
    eventId: "caffeine-code",
    day: 2,
    date: "2026-11-29",
    startTime: "10:00",
    endTime: "13:30",
    startTimeMinutes: 600,
    endTimeMinutes: 810,
    durationMinutes: 210,
    stageOrRound: "Hackathon Finale & Pitching",
    isTentative: true,
  },
  {
    id: "eafc-26-d2",
    eventId: "eafc-26",
    day: 2,
    date: "2026-11-29",
    startTime: "10:30",
    endTime: "13:30",
    startTimeMinutes: 630,
    endTimeMinutes: 810,
    durationMinutes: 180,
    stageOrRound: "FC Knockout Stages",
    isTentative: true,
  },
  {
    id: "draven-d2",
    eventId: "draven",
    day: 2,
    date: "2026-11-29",
    startTime: "11:00",
    endTime: "15:30",
    startTimeMinutes: 660,
    endTimeMinutes: 930,
    durationMinutes: 270,
    stageOrRound: "Crisis & Resolution Voting",
    isTentative: true,
  },
  {
    id: "tinder-startups-d2",
    eventId: "tinder-startups",
    day: 2,
    date: "2026-11-29",
    startTime: "11:30",
    endTime: "14:00",
    startTimeMinutes: 690,
    endTimeMinutes: 840,
    durationMinutes: 150,
    stageOrRound: "Speed Dating & Pitch Arena",
    isTentative: true,
  },
  {
    id: "one-take-d2",
    eventId: "one-take",
    day: 2,
    date: "2026-11-29",
    startTime: "12:00",
    endTime: "14:30",
    startTimeMinutes: 720,
    endTimeMinutes: 870,
    durationMinutes: 150,
    stageOrRound: "Solo Dance Showdown",
    isTentative: true,
  },
  {
    id: "clone-and-conquer-d2",
    eventId: "clone-and-conquer",
    day: 2,
    date: "2026-11-29",
    startTime: "14:00",
    endTime: "17:00",
    startTimeMinutes: 840,
    endTimeMinutes: 1020,
    durationMinutes: 180,
    stageOrRound: "Rapid Build Challenge",
    isTentative: true,
  },
  {
    id: "bgmi-d2",
    eventId: "bgmi",
    day: 2,
    date: "2026-11-29",
    startTime: "14:00",
    endTime: "17:30",
    startTimeMinutes: 840,
    endTimeMinutes: 1050,
    durationMinutes: 210,
    stageOrRound: "Grand Finals",
    isTentative: true,
  },
  {
    id: "kathputli-d2",
    eventId: "kathputli",
    day: 2,
    date: "2026-11-29",
    startTime: "15:00",
    endTime: "17:30",
    startTimeMinutes: 900,
    endTimeMinutes: 1050,
    durationMinutes: 150,
    stageOrRound: "Dramatic Stage Play",
    isTentative: true,
  },
  {
    id: "shabd-sangram-d2",
    eventId: "shabd-sangram",
    day: 2,
    date: "2026-11-29",
    startTime: "15:30",
    endTime: "17:30",
    startTimeMinutes: 930,
    endTimeMinutes: 1050,
    durationMinutes: 120,
    stageOrRound: "Rap Battle Cypher",
    isTentative: true,
  },
  {
    id: "take-over-d2",
    eventId: "take-over",
    day: 2,
    date: "2026-11-29",
    startTime: "18:00",
    endTime: "20:00",
    startTimeMinutes: 1080,
    endTimeMinutes: 1200,
    durationMinutes: 120,
    stageOrRound: "Mega Group Dance Finals",
    isTentative: true,
  },
  {
    id: "shahi-libaas-d2",
    eventId: "shahi-libaas",
    day: 2,
    date: "2026-11-29",
    startTime: "19:30",
    endTime: "22:00",
    startTimeMinutes: 1170,
    endTimeMinutes: 1320,
    durationMinutes: 150,
    stageOrRound: "Royal Heritage Runway Gala",
    isTentative: true,
  },
];

/** Index mapping event.id -> FestEvent */
export const EVENTS_BY_ID = new Map<string, FestEvent>(
  EVENTS.map((e) => [e.id, e])
);

/**
 * Get scheduled fest events for Day 1, Day 2, or All Days.
 * Combines slot timings with the canonical event information.
 */
export function getScheduledEvents(day?: 1 | 2 | "all"): ScheduledFestEvent[] {
  const slots =
    day === undefined || day === "all"
      ? FESTIVAL_SCHEDULE_SLOTS
      : FESTIVAL_SCHEDULE_SLOTS.filter((s) => s.day === day);

  return slots
    .map((slot) => {
      const baseEvent = EVENTS_BY_ID.get(slot.eventId);
      if (!baseEvent) return null;
      return {
        ...baseEvent,
        slot,
      } as ScheduledFestEvent;
    })
    .filter((e): e is ScheduledFestEvent => e !== null);
}

/**
 * Lane Allocation Algorithm (Interval Scheduling):
 * Places overlapping events into separate vertical lanes so no cards overlap visually.
 * Returns the lanes and a mapping of slot.id -> laneIndex.
 */
export function calculateTimelineLanes(
  events: ScheduledFestEvent[],
  bufferMinutes = 0
): {
  lanes: ScheduledFestEvent[][];
  eventLaneMap: Map<string, number>;
  totalLanes: number;
} {
  // Sort events by start time, and then longer duration first
  const sorted = [...events].sort((a, b) => {
    if (a.slot.startTimeMinutes !== b.slot.startTimeMinutes) {
      return a.slot.startTimeMinutes - b.slot.startTimeMinutes;
    }
    return b.slot.durationMinutes - a.slot.durationMinutes;
  });

  const laneEndTimes: number[] = [];
  const lanes: ScheduledFestEvent[][] = [];
  const eventLaneMap = new Map<string, number>();

  for (const item of sorted) {
    let placedLane = -1;

    for (let i = 0; i < laneEndTimes.length; i++) {
      const laneEndTime = laneEndTimes[i] ?? 0;
      if (laneEndTime + bufferMinutes <= item.slot.startTimeMinutes) {
        placedLane = i;
        laneEndTimes[i] = item.slot.endTimeMinutes;
        lanes[i]?.push(item);
        break;
      }
    }

    if (placedLane === -1) {
      placedLane = laneEndTimes.length;
      laneEndTimes.push(item.slot.endTimeMinutes);
      lanes.push([item]);
    }

    item.lane = placedLane;
    eventLaneMap.set(item.slot.id, placedLane);
  }

  return {
    lanes,
    eventLaneMap,
    totalLanes: lanes.length,
  };
}

/**
 * Compute the min and max minutes bounds for a collection of scheduled events.
 * Padded to clean 30-minute intervals.
 */
export function getTimelineBounds(
  events: ScheduledFestEvent[],
  padMinutes = 30
): {
  minMinutes: number;
  maxMinutes: number;
  totalMinutes: number;
} {
  if (events.length === 0) {
    return { minMinutes: 600, maxMinutes: 1320, totalMinutes: 720 };
  }

  let min = 1440;
  let max = 0;

  for (const e of events) {
    if (e.slot.startTimeMinutes < min) min = e.slot.startTimeMinutes;
    if (e.slot.endTimeMinutes > max) max = e.slot.endTimeMinutes;
  }

  // Snap to clean half-hour boundaries with optional padding
  const paddedMin = Math.max(0, Math.floor((min - padMinutes) / 30) * 30);
  const paddedMax = Math.min(1440, Math.ceil((max + padMinutes) / 30) * 30);

  return {
    minMinutes: paddedMin,
    maxMinutes: paddedMax,
    totalMinutes: Math.max(60, paddedMax - paddedMin),
  };
}

/**
 * Determines festival live status based on actual current time (or an optional override Date).
 */
export function getFestivalLiveStatus(nowDate = new Date()): {
  isLive: boolean;
  currentDay: 1 | 2 | null;
  currentMinutes: number;
  timeString: string;
  isPast: boolean;
  isUpcoming: boolean;
} {
  // Convert current time to IST offset (+05:30) if possible
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utc = nowDate.getTime() + nowDate.getTimezoneOffset() * 60 * 1000;
  const istDate = new Date(utc + istOffset);

  const year = istDate.getFullYear();
  const month = (istDate.getMonth() + 1).toString().padStart(2, "0");
  const dayOfMonth = istDate.getDate().toString().padStart(2, "0");
  const dateStr = `${year}-${month}-${dayOfMonth}`;

  const hours = istDate.getHours();
  const minutes = istDate.getMinutes();
  const currentMinutes = hours * 60 + minutes;
  const timeString = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;

  let currentDay: 1 | 2 | null = null;
  if (dateStr === "2026-11-28") currentDay = 1;
  else if (dateStr === "2026-11-29") currentDay = 2;

  const festStart = new Date("2026-11-28T10:00:00+05:30").getTime();
  const festEnd = new Date("2026-11-29T22:30:00+05:30").getTime();
  const currentEpoch = nowDate.getTime();

  const isLive = currentDay !== null && currentMinutes >= 600 && currentMinutes <= 1350;
  const isUpcoming = currentEpoch < festStart;
  const isPast = currentEpoch > festEnd;

  return {
    isLive,
    currentDay,
    currentMinutes,
    timeString,
    isPast,
    isUpcoming,
  };
}
