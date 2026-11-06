/**
 * The people on the About Us page. EVERYTHING here is a placeholder for now: replace the names and roles, and replace
 * `photo` with the real picture (put the file in public/team/ and use its path, e.g. "/team/asha.webp").
 * Photos are portraits, 4:5 (the placeholders are 480x600). The group order is the page order.
 */
export interface TeamMember {
  name: string;
  role: string;
  /** Path under /public. 4:5 portrait, about 480x600. */
  photo: string;
}

export interface TeamGroup {
  id: string;
  title: string;
  /** One line shown under the group's title. */
  blurb: string;
  members: TeamMember[];
}

export const PHOTO = { width: 480, height: 600 } as const;
const photo = (n: number) => `/team/p${((n - 1) % 8) + 1}.webp`;

let counter = 0;
const member = (role: string): TeamMember => {
  counter += 1;
  return { name: `Team Member ${String(counter).padStart(2, "0")}`, role, photo: photo(counter) };
};

/** The Core Team is shown first, with slightly larger cards than every other team. */
export const CORE_TEAM: TeamGroup = {
  id: "core",
  title: "Core Team",
  blurb: "The heads of the festival, who hold every thread together.",
  members: [member("Festival Head"), member("Festival Head"), member("Secretary"), member("Treasurer")],
};

/** The Tech Team, second: 7 people, the same card size as the teams below. */
export const TECH_TEAM: TeamGroup = {
  id: "tech",
  title: "Tech Team",
  blurb: "The people who built the website, the campus game and everything that runs behind the curtain.",
  members: [
    member("Tech Lead"),
    member("Frontend Developer"),
    member("Frontend Developer"),
    member("Game Developer"),
    member("Backend Developer"),
    member("Design Engineer"),
    member("QA and Performance"),
  ],
};

/** The rest of the Damru team, in page order. The cards are all the same size, and any number of people fills its rows evenly. */
export const TEAM_GROUPS: TeamGroup[] = [
  {
    id: "design",
    title: "Design and Creative",
    blurb: "The art, the posters and the look of the festival.",
    members: [
      member("Creative Lead"),
      member("Illustrator"),
      member("Illustrator"),
      member("Graphic Designer"),
      member("Graphic Designer"),
      member("Motion Designer"),
      member("Video Editor"),
      member("Photography"),
    ],
  },
  {
    id: "events",
    title: "Events and Culture",
    blurb: "Every stage, every competition and every performance.",
    members: [
      member("Events Head"),
      member("Music Coordinator"),
      member("Dance Coordinator"),
      member("Theatre Coordinator"),
      member("Literary Coordinator"),
      member("Esports Coordinator"),
      member("Art Coordinator"),
      member("Fashion Coordinator"),
      member("Stage Manager"),
      member("Judges and Guests"),
      member("Registrations"),
      member("Volunteer Lead"),
    ],
  },
  {
    id: "marketing",
    title: "Marketing and PR",
    blurb: "How the world hears about Damru.",
    members: [
      member("Marketing Head"),
      member("Social Media"),
      member("Social Media"),
      member("Content Writer"),
      member("Content Writer"),
      member("Outreach"),
      member("Campus Ambassadors"),
      member("Media Relations"),
    ],
  },
  {
    id: "sponsorship",
    title: "Sponsorship",
    blurb: "The partners who make the festival possible.",
    members: [
      member("Sponsorship Head"),
      member("Partnerships"),
      member("Partnerships"),
      member("Partnerships"),
      member("Brand Relations"),
      member("Finance"),
      member("Finance"),
      member("Merchandise"),
    ],
  },
  {
    id: "operations",
    title: "Operations and Hospitality",
    blurb: "Logistics, stay, safety and everything on the ground.",
    members: [
      member("Operations Head"),
      member("Logistics"),
      member("Logistics"),
      member("Hospitality"),
      member("Hospitality"),
      member("Transport"),
      member("Security"),
      member("Food and Stalls"),
      member("Medical"),
      member("Volunteer Lead"),
    ],
  },
];
