/**
 * The people on the About Us page. Names and roles come from the Core Team details form. Matching photos are served from public/pics; unmatched names use generated placeholders in public/team/.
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

const TEAM_PHOTOS: Record<string, string> = {
  "Shresth Juyal": "/pics/WhatsApp Image 2026-11-06 at 9.07.55 PM - Shresth Juyal.jpeg",
  "Arpit Tripathi": "/pics/arpit-tripathi.webp",
  "Kapish Rohilla": "/pics/kapish-rohilla.webp",
  "Devanshi": "/pics/devanshi.webp",
  "Saumya Verma": "/pics/saumya-verma.webp",
  "Raghav Singhal": "/pics/IMG-20260912-WA0005 - Raghav Singhal.jpg",
  "Praveen Kumar": "/pics/Profile pic  - Praveen Kumar.png",
  "Iman Sarkar": "/pics/WhatsApp Image 2026-11-08 at 13.37.03 - Iman Sarkar.jpeg",
  "Himi Tyagi": "/pics/Snapchat-557795544 - Himi Tyagi.jpg",
  "Jagrati Jain": "/pics/IMG-20260822-WA0136 - Jagrati jain.jpg",
  "Japinder Kaur": "/pics/Japinder_damru - Japinder Kaur.jpeg",
  "Hansika Singh": "/pics/photo - Hansika Singh.png",
  "Adrika Ghosh": "/pics/IMG-20261018-WA0140 - Adrika Ghosh.jpg",
  "Mukund Hari Mittal": "/pics/IMG-20260118-WA0290 - Mukund Hari Mittal.jpg",
  "Raj Khatri": "/pics/Raj picture - Raj Khatri.png",
  "Saksham Kejriwal": "/pics/IMG-20250904-WA0068 - Saksham Kejriwal.jpeg",
  "Devishi Grover": "/pics/PHOTO-2026-11-02-12-58-47 - Devishi Grover.jpg",
  "Yashaswi Gusain": "/pics/WhatsApp Image 2026-11-07 at 11.31.23 - Yashaswi Gusain.jpeg",
  "Deeksha Agrawal": "/pics/WhatsApp Image 2026-11-07 at 22.03.21 - Deeksha Agrawal.jpeg",
  "Vedaant Chopra": "/pics/WhatsApp Image 2026-11-07 at 22.09.40 - Vedaant Chopra.jpeg",
  "Nikunj Pujara": "/pics/WhatsApp Image 2026-11-07 at 22.55.54 - NIKUNJ PUJARA.jpeg",
  "Aaryan Krishna": "/pics/profile - Aaryan Krishna.png",
  "Pakhi Arora": "/pics/Snapchat-1985975233 - Pakhi Arora.jpg",
  "Lakshay Chaudhary": "/pics/IMG_20261106_213559 - Lakshay Chaudhary.jpg",
  "Alok Rawat": "/pics/IMG-20260928-WA0016 - Alok Rawat.jpg",
  "Harsh Raja": "/pics/IMG-20261023-WA0198 - Harsh Raja.jpg",
  "Pratham Nirwal": "/pics/IMG-20261106-WA0030 (1) - Pratham Nirwal.jpg",
  "Saksham Saxena": "/pics/Screenshot_2026-11-06-21-25-17-36_1c337646f29875672b5a61192b9010f9 - Saksham Saxena.jpg",
  "Shubh Mehrotra": "/pics/IMG-20261018-WA0079 - Shubh Mehrotra.jpg",
  "Pranav Singh": "/pics/pranav_singh - Pranav Singh.png",
  "Kapish Garg": "/pics/KapishProfile - Kapish Garg.png",
  "Vansh Singh": "/pics/IMG-20261006-WA0029 - Vansh Singh.jpg",
  "Sneha Bhardwaj": "/pics/IMG-20260908-WA0156 - Sneha Bhardwaj.jpg",
  "Aarav Jain": "/pics/WhatsApp Image 2026-10-06 at 17.33.26 - Aarav Jain.jpeg",
  "Vedika Hooda": "/pics/IMG-20261009-WA0131 - Vedika Hooda.jpg",
  "Sujay Barui": "/pics/IMG_20261106_215311 - Sujay Barui.jpg",
  "Fenil Sata": "/pics/WhatsApp Image 2026-11-06 at 23.09.49 - Fenil Sata.jpeg",
  "Nitanshu Goyal": "/pics/WhatsApp Image 2026-11-06 at 22.34.04 - Nitanshu Goyal.jpeg",
  "Anshika Srivastava": "/pics/IMG-20260201-WA0033 - Anshika Srivastava.jpg",
  "Rudransh Singh": "/pics/Screenshot_20261109-025342 - Rudransh Singh.png",
  "Aditya Samadhiya": "/pics/Thoughtful Professional Portrait - Aditya Samadhiya.png",
  "Harsh Vardhan": "/pics/IMG-20250927-WA0033 - Harsh Vardhan.jpg",
  "Ravi Krishnan": "/pics/my.jpeg - Ravi Krishnan.png",
  "Priyanshi Choudhary": "/pics/PFP - Priyanshi Choudhary.jpeg",
  "Aadarsh": "/pics/WhatsApp Image 2026-11-06 at 23.15.00 - Aadarsh.jpeg",
  "Jayanth Pranay Konada": "/pics/jayanth-pranay-konada.webp",
  "Panika": "/pics/PXL_20261005_163544816~5 - Panika P.jpg",
  "Turanya": "/pics/Turanya_damru pic - TURANYA T.png",
  "Sanprit": "/pics/IMG-20260903-WA0018(1) - Sanprit Danav.jpg",
  "Aadii Tanwar": "/pics/WhatsApp Image 2026-09-26 at 09.58.01 - Aaditya Tanwar.jpeg",
  "Dikshika": "/pics/WhatsApp Image 2026-11-06 at 22.57.46 - Dikshika D.jpeg",
  "Chahat": "/pics/WhatsApp Image 2026-11-07 at 13.44.45 - Chahat C.jpeg",
  "Preet": "/pics/WhatsApp Image 2026-11-06 at 21.17.53 - Preet Kalra.jpeg",
  "Yuvansh Juneja": "/pics/Yuvansh_image.jpeg",
};

let counter = 0;
const member = (name: string, role: string): TeamMember => {
  counter += 1;
  return { name, role, photo: TEAM_PHOTOS[name] ?? photo(counter) };
};

/** The Core Team is shown first, with slightly larger cards than every other team. It is the lead of every team, so leads are not listed again in their own teams. */
export const CORE_TEAM: TeamGroup = {
  id: "core",
  title: "Core Team",
  blurb: "The heads of the festival, who hold every thread together.",
  members: [
    member("Aabir Sarkar", "Fest Lead"),
    member("Kapish Rohilla", "Tech Lead"),
    member("Prateek Girdhar", "Design Lead"),
    member("Harshita Panwar", "Decoration Lead"),
    member("Puneet Kathuria", "Events Lead"),
    member("Vaibhav Rajput", "Marketing Lead"),
    member("Shubham Jain", "Marketing Lead"),
    member("Aaryan Krishna", "Marketing Lead"),
    member("Pratham Nirwal", "Outreach Lead"),
    member("Pranav Singh", "Sponsorship Lead"),
    member("Aditya Samadhiya", "Logistics and Operations Lead"),
    member("Deepanshu Chaudhary", "Operations Lead"),
  ],
};

/** The Tech Team, second, the same card size as the teams below. */
export const TECH_TEAM: TeamGroup = {
  id: "tech",
  title: "Tech Team",
  blurb: "The people who built the website, the campus game and everything that runs behind the curtain.",
  members: [
    member("Yuvansh Juneja", "Member"),
    member("Arpit Tripathi", "Member"),
    member("Shresth Juyal", "Member"),
    member("Raghav Singhal", "Member"),
    member("Preet", "Member"),
  ],
};

/** The rest of the Damru team, in page order (their leads are in the Core Team). The cards are all the same size, and any number of people fills its rows evenly. */
export const TEAM_GROUPS: TeamGroup[] = [
  {
    id: "design",
    title: "Design Team",
    blurb: "The art, the posters and the look of the festival.",
    members: [
      member("Praveen Kumar", "Member"),
      member("Keshar Soni", "Member"),
      member("Chaliki Chinmay Sai", "Member"),
      member("Iman Sarkar", "Member"),
    ],
  },
  {
    id: "decoration",
    title: "Decoration Team",
    blurb: "The stages, the spaces and the colour of the campus.",
    members: [
      member("Himi Tyagi", "Member"),
      member("Miraya Chauhan", "Member"),
      member("Aniket Kumar", "Member"),
      member("Prakhar", "Member"),
      member("Jagrati Jain", "Member"),
      member("Vaishnavi Srishti", "Member"),
      member("Japinder Kaur", "Member"),
      member("Khushi Singh", "Member"),
      member("Tarushi Goswami", "Member"),
      member("Ayush Kashyap", "Member"),
      member("Hansika Singh", "Member"),
      member("Adrika Ghosh", "Member"),
      member("Namya Pathry", "Member"),
      member("Akanksha Samantray", "Member"),
      member("Kanika Prajapati", "Member"),
      member("Vaishnavi Gupta", "Member"),
      member("Dia Chowdhary", "Member"),
    ],
  },
  {
    id: "events",
    title: "Events Team",
    blurb: "Every stage, every competition and every performance.",
    members: [
      member("Mukund Hari Mittal", "Member"),
      member("Raj Khatri", "Member"),
      member("Vansh Jain", "Member"),
      member("Saksham Kejriwal", "Member"),
      member("Arnav Jindal", "Member"),
      member("Devishi Grover", "Member"),
      member("Yashaswi Gusain", "Member"),
      member("Yashwinder Singh", "Member"),
      member("Ankur Agarwal", "Member"),
      member("Deeksha Agrawal", "Member"),
      member("Vedaant Chopra", "Member"),
      member("Nikunj Pujara", "Member"),
      member("Rushil Sinha", "Member"),
    ],
  },
  {
    id: "marketing",
    title: "Marketing Team",
    blurb: "How the world hears about Damru.",
    members: [
      member("Aryan Mudgal", "Member"),
      member("Varshith Reddy Bobba", "Member"),
      member("Pakhi Arora", "Member"),
      member("Lakshay Chaudhary", "Member"),
      member("Chandrasekhar Panda", "Member"),
      member("Divyanshi Khanka", "Member"),
      member("Alok Rawat", "Member"),
      member("Abhradip Ghosal", "Member"),
      member("Ayesha Khan", "Member"),
      member("Harsh Raja", "Member"),
      member("Jannat", "Member"),
      member("Turanya", "Member"),
    ],
  },
  {
    id: "outreach",
    title: "Outreach Team",
    blurb: "The people who bring other campuses and communities in.",
    members: [
      member("Saksham Saxena", "Member"),
      member("Saumya Verma", "Member"),
      member("Siddhi Modi", "Member"),
      member("Chahat", "Member"),
      member("Shubh Mehrotra", "Member"),
      member("Devanshi", "Member"),
    ],
  },
  {
    id: "sponsorship",
    title: "Sponsorship Team",
    blurb: "The partners who make the festival possible.",
    members: [
      member("Kapish Garg", "Member"),
      member("Sarthak Aggarwal", "Member"),
      member("Vansh Singh", "Member"),
      member("Dhruv Singla", "Member"),
      member("Aditya Dhanraj Singh", "Member"),
      member("Sneha Bhardwaj", "Member"),
      member("Aadii Tanwar", "Member"),
      member("Aarav Jain", "Member"),
      member("Vedika Hooda", "Member"),
      member("Sujay Barui", "Member"),
      member("Tamanpreet Kaur", "Member"),
      member("Dikshika", "Member"),
      member("Fenil Sata", "Member"),
      member("Nitanshu Goyal", "Member"),
      member("Poorak Pandey", "Member"),
      member("Anshika Srivastava", "Member"),
      member("Rudransh Singh", "Member"),
    ],
  },
  {
    id: "operations",
    title: "Logistics and Operations",
    blurb: "Logistics, stay, safety and everything on the ground.",
    members: [
      member("Aden Malik", "Member"),
      member("Hridayraj Singh Krishnawat", "Member"),
      member("Harsh Vardhan", "Member"),
      member("Ravi Krishnan", "Member"),
      member("Priyanshi Choudhary", "Member"),
      member("Aadarsh", "Member"),
      member("Vamsi Krishna", "Member"),
      member("Jayanth Pranay Konada", "Member"),
      member("Harshit Bharara", "Member"),
      member("Sanprit", "Member"),
      member("Yuvraj Babbar", "Member"),
      member("Panika", "Member"),
      member("Krishiv", "Member"),
    ],
  },
];
