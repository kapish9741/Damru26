// longer notes for the "about this place" panel (press E at a place)

const OFFICIAL = 'rishihood.edu.in, apply.rishihood.edu.in';
const HOSTEL = [
  'The campus is fully residential: every learner lives on campus.',
  'Hostel rooms are air-conditioned and shared.',
  'The mess serves vegetarian meals every day (reported).',
];
const SPORTS = [
  'The university lists gyms and sports fields on campus; a learner on the official site mentions basketball courts and an indoor swimming pool.',
  'Its sports fest Spardha (2024) had volleyball, basketball, football, tennis, badminton and swimming.',
];
const DAMRU = [
  "Damru is the annual cultural festival of Rishihood University: two days where the folk traditions, royal grandeur and performing arts of Rajasthan meet the energy of a young campus. The first edition ran on 29–30 November 2024 and the second on 29–30 November 2025.",
  "Damru '26, “The Royal Cultural Extravaganza”, is on 28–29 November 2026, with 17 competitions in music, dance, theatre, art, literary, tech and esports, stage shows that fill the evenings, and a campus dressed as a palace.",
];
const DAMRU_FACTS = ['At a glance (damrufest.in): 25+ events, 50+ performances, 30+ colleges, 2000+ footfall.', 'Festival contact: damru@rishihood.edu.in · +91 90584 07811 · +91 96672 16931.'];

export const PLACE_INFO = {
  gate: {
    sub: 'MAIN GATE',
    paras: [
      "Gate 2 is the main way into the campus, with the small security guard cabin just inside it. For the fest it is wrapped in marigolds under the DAMRU '26 arch and the Rishihood University banner.",
      'Rishihood University is on NH-44 (GT Road) in Sonipat, Haryana, in the Delhi NCR. The university says it is about 50 minutes from Jahangirpuri Metro Station in Delhi.',
    ],
    facts: [
      'Address: NH-44 (GT Road), Delhi NCR, Sonipat, Haryana 131021.',
      'Became a university under the Haryana Private Universities (Amendment) Act, 2020, and was formally inaugurated in 2021.',
      'Motto: व्यक्ति | विचार | व्यवस्था (Vyakti | Vichar | Vyavastha).',
      'Security on campus round the clock.',
      "Damru '26 contact: damru@rishihood.edu.in · +91 90584 07811.",
    ],
    src: 'rishihood.edu.in/our-story, apply.rishihood.edu.in, PRS India (Haryana Bill 1 of 2020)',
  },
  entrance: {
    sub: 'OUTSIDE THE CAMPUS',
    paras: [
      'The main entrance sign on the road outside the wall, where the road from Gate 1 turns in towards Gate 2.',
      'The university runs on a 25-acre, Wi-Fi-enabled campus beside NH-44 in Sonipat.',
    ],
    facts: ['Campus: about 25 acres, Wi-Fi throughout.', 'Run by the Rishihood Foundation, a not-for-profit (Section 8) company.'],
    src: OFFICIAL,
  },
  gate1: {
    sub: 'OUTSIDE THE CAMPUS',
    paras: [
      'The far gate at the west end of the road outside the campus, with the parking beside it.',
      'Rishihood grew out of the Vision India Foundation, started in 2014 with Suresh Prabhu, who is the university’s Founding Chancellor.',
    ],
    facts: ['Founding Chancellor: Suresh Prabhu.', 'Co-Founder & Vice Chancellor: Shobhit Mathur.', 'Co-Founder & CEO: Sahil Aggarwal.'],
    src: 'rishihood.edu.in/our-story, rishihood.edu.in/board-of-founders',
  },
  res4: {
    sub: 'BOYS HOSTEL',
    paras: [
      'Residency-4 is the boys hostel by Gate 2: ten storeys of grey panels between tall brick piers, with glass shopfronts under its long balcony. It faces the drop-off canopy of Blocks B and C across the road.',
      ...HOSTEL,
    ],
    src: OFFICIAL + ', Collegedunia (mess)',
  },
  res1: { sub: 'RESIDENCE', paras: ['Residency 1 is the first of the three residencies up the west side: ten storeys of brick with grey concrete balconies. Pushpa Devi Dining Hall runs along its east side.', ...HOSTEL], src: OFFICIAL + ', Collegedunia (mess)' },
  res2: { sub: 'GIRLS HOSTEL', paras: ['Residency 2 is the girls hostel: ten storeys of brick with grey concrete balconies, and its own drop-off point on the west road.', ...HOSTEL], src: OFFICIAL + ', Collegedunia (mess)' },
  res3: { sub: 'RESIDENCE', paras: ['Residency 3 stands in the north-west corner of the campus, the last of the three residencies up the west side.', ...HOSTEL], src: OFFICIAL + ', Collegedunia (mess)' },
  blockA: {
    sub: 'CLASSROOMS · DINING',
    paras: [
      'Block A is seven storeys tall. The lower two are beige stone, with a colonnade of stone pillars and the big mountain painting on the Atrium side; brick above. The A-Block Dining Hall is at its north end, and its south end is for staff only.',
      'Rishihood’s programmes include BBA Entrepreneurship, B.Design, B.Sc (Hons) Psychology, B.Tech CS & Data Science and B.Tech CS & AI, plus a Foundation year.',
    ],
    facts: ['A skybridge links Block A to Block B on the second floor.', "Damru '26: the esports (BGMI, Real Cricket, EAFC 26) are on the 4th and 5th floors."],
    src: OFFICIAL,
  },
  blockB: {
    sub: 'LIBRARY & MAIN AUDITORIUM',
    paras: [
      'Block B holds the library and the main auditorium: four storeys of brick with big windows. Five flags stand at its Atrium corner, and the red #ApproachingRishihood sign faces Block C across the passage.',
      'The library has journals, e-books and quiet study areas, with an indoor section and a balcony section (reported).',
      'The campus has a 350-seat air-conditioned auditorium and three 120-seat seminar halls (reported).',
    ],
    facts: ['Two open skybridges link it to Block C, on the first and second floors.', "Damru '26 in the Main Auditorium: Sur Darbaar (solo singing), One Take (solo dance), Take Over (group dance) and Kathputli (stage play). In the Library: Caffeine Code, the hackathon."],
    src: 'Careers360 (library), Collegedunia and Pagalguy (auditorium)',
  },
  blockC: {
    sub: 'CLASSROOMS · LABS',
    paras: [
      'Block C is four storeys of brick, with three tall stone jali panels on the Atrium side and brick towers above its roof. Beside it, stone steps with water channels go down into the sunken court.',
      'The university lists an Immersive Media Lab (storytelling with AI, VR and AR), a Human Augmentation Lab, 3D printers and AR/VR setups.',
    ],
    facts: ['SASTech, the Sajjan Agarwal School of Technology, was launched in April 2026.', 'MaNaS is the Mahesh Navani School of Brain, Body and Behaviour.'],
    src: OFFICIAL + ', The Tribune (SASTech launch)',
  },
  atrium: {
    sub: 'THE COURTYARD',
    paras: [
      'The Atrium is the paved courtyard between Blocks A, B and C: the national flag, the Pillar of Rishihood, frangipani trees in granite planters, and stone steps with water channels going down into a sunken court to the stone jali wall.',
      'Rishihood calls itself “India’s first impact university”. Its vision: “Reimagining higher education as a force for national transformation.”',
    ],
    facts: ['Motto: व्यक्ति | विचार | व्यवस्था (Vyakti | Vichar | Vyavastha).', "Damru '26: Banjare, the nukkad natak, is performed here in the Atrium."],
    src: 'rishihood.edu.in, rishihood.edu.in/board-of-founders',
  },
  flag: {
    sub: 'THE ATRIUM',
    paras: [
      'The national flag flies on a tall white pole in a granite planter in the middle of the Atrium. Straight north of it, steps go down into the sunken court to the jali wall.',
      'Each year learners and faculty take on the 100 Km Walk, a two-day endurance walk.',
    ],
    src: 'rishihood.edu.in',
  },
  dropoff: {
    sub: 'BLOCKS B & C',
    paras: [
      'The drop-off canopy, on grey steel columns at the end of the passage between Block B and Block C, is where cars drop students. Residency-4 is across the road.',
      'Full medical facilities and round-the-clock security are listed among the campus services.',
    ],
    src: OFFICIAL,
  },
  pdhall: {
    sub: 'DINING HALL',
    paras: [
      'Pushpa Devi Dining Hall is the low brick dining hall along the east side of Residency 1, with its glass front on the inner road.',
      'The mess serves vegetarian meals every day (reported), and a Student Mess Committee helps plan the menus (reported).',
    ],
    src: 'Collegedunia, Pagalguy',
  },
  nescafe: { sub: 'CAFÉ', paras: ['The red Nescafé store at the north-east corner of Residency 1, its counter facing Residency 2, with tables outside under the lights.'] },
  chai: { sub: 'TEA STOP', paras: ['Chai Adda is the tea stop at the north-west corner of the Learners Arena, with tables out on the walk.'] },
  arena: {
    sub: 'SPORTS',
    paras: ['The Learners Arena has brick reliefs of athletes across its walls and a black canopy with downlights over the stone ground floor. Chai Adda is at its north-west corner.', ...SPORTS],
    src: OFFICIAL + ', Rishihood newsletter (April 2024)',
  },
  tennis: { sub: 'SPORTS', paras: ['The blue lawn tennis court on the east side, fenced and lit by floodlights for the evening.', ...SPORTS], src: OFFICIAL + ', Rishihood newsletter (April 2024)' },
  basket: { sub: 'SPORTS', paras: ['The red basketball court next to the tennis court, with a hoop at each end.', ...SPORTS], facts: ["Damru '26 on this court: Shabd Sangram, the rap battle, and Collision, the street dance off."], src: OFFICIAL + ', Rishihood newsletter (April 2024), damrufest.in' },
  football: { sub: 'SPORTS', paras: ['The football ground in the north-east corner, with goals at both ends and floodlights.', ...SPORTS], src: OFFICIAL + ', Rishihood newsletter (April 2024)' },
  park: {
    sub: 'DAMRU GROUNDS',
    paras: ['Central Park is the two big lawns in the middle of the campus. Tonight the south lawn has the food street and the north lawn the palace stage.', ...DAMRU],
    facts: DAMRU_FACTS,
    src: 'damrufest.in, The Tribune',
  },
  neem: { sub: 'CENTRAL PARK', paras: ['The old neem tree in Central Park, with a round brick seat built round its trunk: a favourite place to sit.'] },
  stalls: {
    sub: "DAMRU '26",
    paras: ['Six stalls under strings of lights on the south lawn of Central Park: pani puri, momos, chaat, kulfi, ring toss and Damru merch. Four of them hold Damru passes for the fest mission.', ...DAMRU],
    src: 'damrufest.in, The Tribune',
  },
  stage: {
    sub: "DAMRU '26 · TONIGHT: NAVJOT AHUJA",
    paras: [
      "The main stage on the north lawn of Central Park: LED screen, light towers and the crowd listening to tonight's headliner, Navjot Ahuja, singing “Khat” and “Intezaar”, which you can hear across the campus, faint by Gate 2 and loud and clear at the front. The music gets louder and clearer the closer you come to the stage.",
      'Navjot Ahuja is an independent singer-songwriter from Jaipur. He started out singing in school assemblies, wrote his first Hindi romantic song in 2012, and spent about 14 years on the live circuit, including daily club shows, before his song “Khat” made him known across the country.',
      '“Khat” is a slow acoustic love song about writing a letter by hand. It reached No. 1 on Spotify’s Global Viral 50 and stayed there for over a month, charting in India, Pakistan and the UAE. He now has over 8.6 million monthly listeners and is managed by REPRESENT.',
    ],
    facts: [
      'From: Jaipur, Rajasthan.',
      'Known for: “Khat”. Other songs named in the press include “Tu Hi Hoon”, “Khud Se Mohabbat”, “Intezaar”, “Mere Ho Tum” and “Chale Gaye” (reported).',
      'Played his first show in Nepal in Kathmandu in August 2026.',
      "Also on the main stage at Damru '26: Bandish Breakouts (battle of bands, ₹40,000) and Shahi Libaas (fashion show, ₹50,000).",
      'His photos are on the two big screens either side of the stage.',
      'The music, dance, stage, fashion and MUN events are on the big boards at the sides of the north ground.',
    ],
    src: 'Filmibeat (2026), representmgmt.in, Onlinekhabar (Aug 2026), damrufest.in',
  },
};
