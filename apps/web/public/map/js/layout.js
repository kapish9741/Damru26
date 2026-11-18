// where everything is, in metres

// map rectangle (x0, y0, x1, y1 with y north) to game rectangle {x0, z0, x1, z1}
export const R = (x0, y0, x1, y1, extra = {}) => ({ x0, z0: -y1, x1, z1: -y0, ...extra });
// map point to game [x, z]
export const P = (x, y) => [x, -y];

// the east side
export const WALL = { x0: -212, z0: -290, x1: 34, z1: 0, gateX0: -38, gateX1: -26 };

// player just inside Gate 2 facing north
export const SPAWN = { player: [-32, -6, Math.PI], camel: [-27, -15, Math.PI], cart: [-31, -15.5, Math.PI], cart2: [-35.5, -19.5, 0],
  // four go-karts on a staggered starting grid up the east road, facing the cone slalom
  karts: [[-37, -31, Math.PI], [-34.2, -31, Math.PI], [-35.6, -27.5, Math.PI], [-32.8, -27.5, Math.PI]],
  // two F1 cars side by side on the long road inside the south wall, facing west
  f1: [[-56, -11.2, -Math.PI / 2], [-56, -16.2, -Math.PI / 2]],
};

export const BUILDINGS = {
  // the small security guard cabin just inside Gate 2
  cabin: R(-25.5, 0.6, -21, 4.4, { h: 3.0 }),
  // east side, across the road from Blocks B and C
  res4: R(-20, 14, 10, 78, { floors: 10, fh: 3.3 }),
  arena: R(-20, 162, 30, 222, { h: 16, base: 5.6 }),
  // round the Atrium, the paved courtyard with the national flag (as in the campus photos)
  blockA: R(-186, 26, -140, 80, { floors: 7, fh: 3.9 }),
  // B and C are long blocks reaching towards the east road, as on the ARAMBH map
  blockB: R(-116, 24, -62, 44, { floors: 4, fh: 3.9 }),
  blockC: R(-116, 60, -62, 83, { floors: 4, fh: 3.9 }),
  // Residency 1, 2 and 3
  res1: R(-186, 96, -140, 150, { floors: 10, fh: 3.3, front: 'e', label: 'RESIDENCY-1' }),
  // Pushpa Devi Dining Hall along Residency 1's east side
  pdHall: R(-140, 98, -132.5, 132, { h: 4.6 }),
  nescafe: R(-139.5, 141, -131, 149.5, { h: 3.8 }),
  res2: R(-186, 156, -140, 206, { floors: 10, fh: 3.3, front: 'e', label: 'RESIDENCY-2', sub: 'GIRLS HOSTEL' }),
  res3: R(-186, 212, -140, 264, { floors: 10, fh: 3.3, front: 'e', label: 'RESIDENCY-3' }),
  kiosk1: R(-210, 60, -204, 72, { h: 3.4 }),
  kiosk2: R(-210, 200, -204, 212, { h: 3.4 }),
  // outside: the guard cabin just inside Gate 1, at the west end of the road along the south wall
  gate1Cabin: R(-290, -27, -284, -21.5, { h: 3 }),
};

// paved areas: material, game rect
export const PAVING = [
  ['forecourt', R(-46, 0, -18, 22)],
  ['checker', R(-203, 8, -46, 20)],  // south ring road (the avenue)
  ['checker', R(-38, 22, -26, 284)],  // east ring road
  ['pavers', R(-203, 272, -38, 284)],  // north ring road
  ['checker', R(-203, 20, -191, 272)],  // west ring road
  ['pavers', R(-212, 20, -203, 272)],  // staff parking and restricted bays along the west wall
  ['checker', R(-130, 84, -120, 272)],  // inner road from the Atrium, up between the residencies
  ['checker', R(-191, 84, -130, 92)],  // cross road between Block A and Residency 1
  ['checker', R(-120, 84, -38, 92)],
  ['pavers', R(-191, 150, -140, 156)],  // the walk between Residency 1 and Residency 2
  ['checker', R(-120, 150, -38, 158)],  // path between the two lawns of Central Park
  ['atrium', R(-140, 20, -116, 84)],  // the Atrium: light grey tiles with dark granite bands
  ['atrium', R(-116, 44, -48, 60)],  // the passage between Block B and Block C, under the
  ['striped', R(-48, 38, -38, 66)],  // drop-off under the canopy, across the road from
  ['plaza', R(-140, 136, -130, 156)],  // the Nescafé store and its tables
  ['plaza', R(-132.5, 94, -130, 136)],  // pavement in front of Pushpa Devi Dining Hall
  ['striped', R(-196, 170, -191, 194)],  // drop-off point by Residency 2 (girls hostel)
  ['striped', R(-32, 80, -26, 93)],  // drop-off point by Residency-4 (boys hostel)
  ['concrete', R(-26, 14, -21, 79)],  // walkway along the Residency-4 colonnade
  ['checker', R(-26, 93, -21, 280)],  // apron along the courts, the Arena and the football
  ['asphalt', R(-460, -18, 200, -6)],  // road outside the wall, through Gate 1 and past the main
  ['asphalt', R(-292, 4, -232, 52)],  // parking outside the west wall, by Gate 1
  ['asphalt', R(-268, -6, -256, 4)],  // its driveway
  ['asphalt', R(-150, -58, -40, -24)],  // parking south of the road
  ['asphalt', R(-100, -24, -88, -18)],  // its driveway
  ['pavers', R(-42, -6, -22, 0)],  // apron outside the gate
];

// the national flag stands on a granite planter in the Atrium
export const FLAG = { c: P(-128, 52), h: 28 };
export const COURTS = R(-18, 98, 28, 156);  // both courts together (outline)
export const TENNIS = R(-18, 98, 28, 125);  // lawn tennis
export const BASKETBALL = R(-18, 129, 28, 156);  // basketball
export const FOOTBALL = R(-18, 228, 30, 284);  // football ground, goals at the north and south ends
// open skybridges with solid stone parapets (floor height y in metres)
export const SKYBRIDGES = [
  { along: 'x', a: -140, b: -116, c: -31, w: 5, y: 7.8 },
  { along: 'z', a: -60, b: -44, c: -110, w: 8, y: 3.9 },
  { along: 'z', a: -60, b: -44, c: -110, w: 8, y: 7.8, roof: true },
];
export const NEEM = P(-56, 97);  // the old neem tree in Central Park
export const ZONES = [  // the bays along the west wall
  { kind: 'restricted', y0: 37, y1: 74 }, { kind: 'staff', y0: 89, y1: 162 },
  { kind: 'restricted', y0: 172, y1: 209 }, { kind: 'staff', y0: 227, y1: 270 },
];
export const GARDEN = { c: P(-54, -31), r: 8 };  // across the road from Gate 2, clear of the road

// the Damru fest
export const NORTH_GROUND = R(-120, 158, -38, 272);
export const MIDDLE_GROUND = R(-120, 92, -38, 150);
export const STAGE = { x: -79, z: -254, w: 40, d: 14, h: 1.8 };  // front edge faces south
export const STALL_ROWS = [
  { z: -108, face: 1 },  // south row, counters face north (towards the aisle)
  { z: -134, face: -1 },  // north row, counters face south
];
export const STALL_X = [-106, -96, -86];  // three a side, tables east of them
export const STALLS = [
  // [name, kind, colour] in order along the south row then the north row
  ['Pani Puri', 'food', '#f2b632'], ['Momos', 'food', '#e45b2a'], ['Ring Toss', 'game', '#2d8fd8'],
  ['Chaat Corner', 'food', '#d93b5a'], ['Kulfi', 'food', '#8e5bd8'], ['Merch', 'game', '#c62828'],
];
export const DHOL = P(-79, 176);  // dhol troupe and dance circle at the way into the north
export const REG_DESK = P(-43, 26);  // wristband desk on the forecourt

export const PLACES = [
  { id: 'gate', name: 'Gate 2 (Main Gate)', x: -32, z: -8, r: 9,
    info: 'The main gate, with the small security guard cabin just inside it. Tonight it is hung with marigolds under the DAMRU \'26 arch.' },
  { id: 'res4', name: 'Residency-4 (Boys Hostel)', x: -26, z: -48, r: 9,
    info: 'The boys hostel by Gate 2: ten storeys of grey panels between tall brick piers, with glass shopfronts under its long balcony, facing the drop-off canopy of Blocks B and C across the road.' },
  { id: 'tennis', name: 'Lawn Tennis Court', x: -24, z: -111, r: 9,
    info: 'The blue tennis court on the east side, fenced and lit by floodlights for the evening.' },
  { id: 'basket', name: 'Basketball Court', x: -24, z: -142, r: 9,
    info: 'The red basketball court next to the tennis court, with a hoop at each end.' },
  { id: 'arena', name: 'Learners Arena', x: -26, z: -186, r: 11,
    info: 'Brick reliefs of athletes across its walls and a black canopy with downlights over the stone ground floor.' },
  { id: 'chai', name: 'Chai Adda', x: -24, z: -212, r: 7,
    info: 'The tea stop at the north-west corner of the Learners Arena, with tables out on the walk.' },
  { id: 'football', name: 'Football Ground', x: -24, z: -256, r: 12,
    info: 'The football ground in the north-east corner, with goals at both ends and floodlights.' },
  { id: 'blockB', name: 'Block B (Library & Main Audi)', x: -58, z: -14, r: 8,
    info: 'The library and the main auditorium: four storeys of brick with big windows. At its Atrium corner stand five flags in front of the tree painting, and the red #ApproachingRishihood sign faces Block C. A stone skybridge links it to Block A on the 2nd floor, and two link it to Block C on the 1st and 2nd floors.' },
  { id: 'dropoff', name: 'Drop-off Canopy', x: -43, z: -52, r: 7,
    info: 'The canopy on grey steel columns at the end of the passage between Block B and Block C, where the cars drop students, across the road from Residency-4.' },
  { id: 'blockC', name: 'Block C', x: -60, z: -87, r: 8,
    info: 'Four storeys of brick. On the Atrium side it has three tall stone jali panels, and brick towers rise above its roof. Next to it, stone steps with water channels go down into a sunken court to the jali wall.' },
  { id: 'flag', name: 'National Flag', x: -128, z: -57, r: 7,
    info: 'The tall white flagpole with the national flag, on its granite planter in the Atrium, in front of the skybridges to Block C.' },
  { id: 'blockA', name: 'Block A', x: -137, z: -30, r: 8,
    info: 'Seven storeys. The lower two are beige stone, with a colonnade of stone pillars and the mountain painting on the Atrium side; brick above. The A-Block Dining Hall is inside, and its south end is restricted to staff.' },
  { id: 'atrium', name: 'Atrium', x: -131, z: -36, r: 9,
    info: 'The paved courtyard between Blocks A, B and C: the national flag, the Pillar of Rishihood, frangipani trees in granite planters, and stone steps with water channels going down into a sunken court to the stone jali wall.' },
  { id: 'pdhall', name: 'Pushpa Devi Dining Hall', x: -126, z: -112, r: 8,
    info: 'The dining hall along the east side of Residency 1, its glass front on the inner road.' },
  { id: 'res1', name: 'Residency 1', x: -125, z: -138, r: 7,
    info: 'The first of the three residencies up the west side: ten storeys of brick with grey concrete balconies.' },
  { id: 'nescafe', name: 'Nescafé', x: -135, z: -153, r: 5,
    info: 'The red Nescafé store at the north-east corner of Residency 1, its counter facing Residency 2, with tables outside under the lights.' },
  { id: 'res2', name: 'Residency 2 (Girls Hostel)', x: -125, z: -184, r: 8,
    info: 'The girls hostel: ten storeys of brick with grey concrete balconies, and the drop-off point on the west road.' },
  { id: 'res3', name: 'Residency 3', x: -125, z: -238, r: 9,
    info: 'The north-west corner of the campus, the last of the three residencies.' },
  { id: 'neem', name: 'Neem Tree', x: -56, z: -97, r: 7,
    info: 'The old neem tree in Central Park, with a round brick seat built round its trunk.' },
  { id: 'park', name: 'Central Park', x: -86, z: -154, r: 10,
    info: 'The two big lawns in the middle of the campus. Tonight the south lawn holds the food & game street and the north lawn the main stage.' },
  { id: 'stalls', name: 'Damru Food & Game Street', x: -94, z: -121, r: 12,
    info: 'Six stalls on the south lawn of Central Park under strings of lights: pani puri, momos, chaat, kulfi, ring toss and Damru merch.' },
  { id: 'stage', name: 'Damru Main Stage', x: -79, z: -226, r: 15,
    info: 'The main stage on the north lawn of Central Park: LED screen, light towers and the crowd waiting for tonight\'s headliner, Navjot Ahuja, the Jaipur singer-songwriter behind the viral hit "Khat". The music gets clearer the closer you come.' },
];

// fest missions
export const PASS_STALLS = [1, 2, 3, 5];
export const STAGE_FRONT = P(-79, 232);


// paths the strolling students follow (game x, z)
export const ROUTES = [
  // through the skybridges (the third number is the height of the bridge floor)
  [[-138, -31.6, 7.8], [-128, -30.4, 7.8], [-118, -31.6, 7.8]],
  [[-112.6, -58.6, 3.9], [-111.4, -45.4, 3.9]],
  [[-111.4, -45.4, 7.8], [-112.6, -58.6, 7.8]],
  [[-50, -12], [-110, -12], [-190, -12]],
  [[-185, -16], [-110, -16], [-48, -16]],
  [[-197, -40], [-197, -150], [-197, -260]],
  [[-125, -95], [-125, -170], [-125, -265]],
  [[-125, -262], [-125, -200], [-125, -100]],
  [[-34, -40], [-34, -130], [-34, -260]],
  [[-30, -258], [-30, -150], [-30, -36]],
  [[-110, -277], [-70, -277], [-42, -277]],
  [[-112, -121], [-92, -121], [-74, -121]],
  [[-74, -120], [-92, -122], [-110, -120]],
  [[-134, -57], [-96, -53], [-60, -52], [-43, -52], [-34, -30]],
  [[-150, -88], [-80, -88], [-44, -88]],
];

// people standing about
export const GROUPS = [
  [-24, -7, 1],  // guard at the security cabin
  [-24, -90, 4],  // at the Residency-4 drop-off point
  [-133, -151.1, 2],  // at the Nescafé counter
  [-56, -102, 3],  // on the seat under the neem tree
  [6, -250, 4],  // a kickabout on the football ground
  [-127, -112, 2],  // outside Pushpa Devi Dining Hall
  [-206, -216, 3],  // at the kiosk on the west street
  [-122, -46, 3],  // in the Atrium by Block B
  [-54, -50, 3],  // drop-off canopy
  [-126, -58, 3],  // in the Atrium by the flag
  [-26, -196, 2],  // in front of the Arena
];
