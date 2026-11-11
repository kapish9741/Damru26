/**
 * The people on the About Us page. Names and roles come from the Core Team details form. The photos are still placeholders: replace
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
const member = (name: string, role: string): TeamMember => {
  counter += 1;
  return { name, role, photo: photo(counter) };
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
      member("Shubham Jain", "Member"),
      member("Aaryan Krishna", "Member"),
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
