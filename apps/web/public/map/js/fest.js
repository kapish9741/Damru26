// the Damru '26 fest
import * as THREE from 'three';
import { boxGeo, quadGeo, barGeo, groundGeo } from './builder.js';
import { canvasMaterial, logoSign, logoImage } from './materials.js';
import { STAGE, STALL_ROWS, STALL_X, STALLS, PASS_STALLS, DHOL, REG_DESK, WALL, SKYBRIDGES } from './layout.js';
import { tex } from './assets.js';
import { makePuppet } from './puppets.js';

const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function festMaterials(M) {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const glow = (c, i) => std({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
  M.truss = std({ color: 0xc9ccd0, metalness: 0.85, roughness: 0.3 });
  M.stageBlack = std({ color: 0x111214, roughness: 0.7 });
  M.stageFloor = std({ color: 0x1c1d20, roughness: 0.25, metalness: 0.2 });
  M.speaker = std({ color: 0x0c0c0d, roughness: 0.55 });
  M.parGlow = glow(0xffb36b, 4);
  M.headLens = glow(0xbfd8ff, 5);
  M.bulbWarm = glow(0xffc77a, 3);
  M.bulbAmber = glow(0xff8a2a, 3);
  M.bulbPink = glow(0xff4f9a, 3);
  M.bulbBlue = glow(0x4fa8ff, 3);
  M.bulbGreen = glow(0x58ff8a, 3);
  M.lanternOrange = glow(0xff7a1a, 1.2);
  M.lanternRed = glow(0xff2a2a, 1.2);
  M.lanternYellow = glow(0xffc21a, 1.2);
  M.marigold = std({ color: 0xff8c00, roughness: 0.8 });
  M.marigoldY = std({ color: 0xffc400, roughness: 0.8 });
  M.leafGreen = std({ color: 0x2f7d32, roughness: 0.8 });
  M.counterWood = std({ color: 0x8a5a33, roughness: 0.7 });
  M.cloth = std({ color: 0xf6f2ea, roughness: 0.9, side: THREE.DoubleSide });
  M.tableTop = std({ color: 0xe9e4da, roughness: 0.5 });
  M.balloonR = std({ color: 0xe53935, roughness: 0.3 });
  M.balloonY = std({ color: 0xfdd835, roughness: 0.3 });
  M.balloonB = std({ color: 0x1e88e5, roughness: 0.3 });
  M.balloonG = std({ color: 0x43a047, roughness: 0.3 });
  M.gold = std({ color: 0xffcf40, emissive: 0xffa500, emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.3 });
}

// ctx: { B, C, M, solo, foot, anims, R, signMaterial
export function buildFest(ctx, quality) {
  const { B, C, M, solo, foot, anims, R, signMaterial, group } = ctx;
  festMaterials(M);
  const bulbKeys = ['bulbWarm', 'bulbWarm', 'bulbAmber', 'bulbWarm', 'bulbPink', 'bulbWarm', 'bulbBlue', 'bulbAmber', 'bulbGreen'];
  const lanternKeys = ['lanternOrange', 'lanternRed', 'lanternYellow'];
  const dyn = new THREE.Group();  // animated pieces (kept out of the merged static meshes)
  dyn.name = 'fest';
  group.add(dyn);

  // --- strings of lights ---
  const bulbGeo = () => new THREE.IcosahedronGeometry(0.065, 0);
  // A sagging string of bulbs (and its wire) between two points
  function lights(a, b, { sag = 0.8, step = 0.55, keys = bulbKeys, lanterns = 0, wire = true } = {}) {
    const len = a.distanceTo(b), n = Math.max(2, Math.round(len / step));
    let prev = a.clone();
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = a.clone().lerp(b, t);
      p.y -= sag * 4 * t * (1 - t);
      if (wire && i > 0) B.add('cable', barGeo(prev, p, 0.012, 3));
      prev = p;
      if (i > 0 && i < n) B.add(keys[(((i + Math.floor(a.x * 7)) % keys.length) + keys.length) % keys.length], bulbGeo(), p.x, p.y - 0.07, p.z);
      if (lanterns && i % lanterns === Math.floor(lanterns / 2)) lantern(p.x, p.y, p.z, lanternKeys[(i / lanterns | 0) % 3]);
    }
  }
  function lantern(x, y, z, key) {
    B.add('cable', barGeo(V(x, y, z), V(x, y - 0.35, z), 0.01, 3));
    const g = new THREE.SphereGeometry(0.28, 24, 16);
    g.scale(1, 1.25, 1);
    B.add(key, g, x, y - 0.72, z);
    B.add('black', new THREE.CylinderGeometry(0.16, 0.16, 0.06, 10), x, y - 0.37, z);
    B.add('black', new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10), x, y - 1.07, z);
  }
  // marigold garland
  function garland(a, b, sag = 0.5) {
    const len = a.distanceTo(b), n = Math.max(2, Math.round(len / 0.11));
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = a.clone().lerp(b, t);
      p.y -= sag * 4 * t * (1 - t);
      B.add(i % 9 === 0 ? 'leafGreen' : (i % 2 ? 'marigold' : 'marigoldY'), new THREE.IcosahedronGeometry(0.075, 0), p.x, p.y, p.z);
    }
  }
  // hanging garland strands (toran) along a beam
  function strands(a, b, every = 0.5, len = 1.0) {
    const d = a.distanceTo(b), n = Math.floor(d / every);
    for (let i = 0; i <= n; i++) {
      const p = a.clone().lerp(b, i / n);
      garland(p, p.clone().add(V(0, -len, 0.001)), 0);
    }
  }

  // --- truss ---
  // square box truss between two points (0.4 m), silver
  function truss(a, b, s = 0.4) {
    const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
    dir.normalize();
    const up = Math.abs(dir.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(dir, up).normalize().multiplyScalar(s / 2);
    const w = new THREE.Vector3().crossVectors(dir, u).normalize().multiplyScalar(s / 2);
    const corners = [u.clone().add(w), u.clone().sub(w), u.clone().negate().sub(w), u.clone().negate().add(w)];
    for (const c of corners) B.add('truss', barGeo(a.clone().add(c), b.clone().add(c), 0.025, 5));
    const n = Math.max(1, Math.round(len / s));
    for (let i = 0; i < n; i++) {
      const p0 = a.clone().lerp(b, i / n), p1 = a.clone().lerp(b, (i + 1) / n);
      for (let k = 0; k < 4; k++) {
        const c0 = corners[k], c1 = corners[(k + 1) % 4];
        B.add('truss', barGeo(p0.clone().add(i % 2 ? c0 : c1), p1.clone().add(i % 2 ? c1 : c0), 0.012, 3));
      }
    }
  }

  // --- the main stage ---
  const S = STAGE, sx = S.x, sz = S.z, hw = S.w / 2, hd = S.d / 2, front = sz + hd, back = sz - hd;
  B.box('stageBlack', S.w, S.h, S.d, sx, S.h / 2, sz);
  B.box('stageFloor', S.w - 0.2, 0.05, S.d - 0.2, sx, S.h + 0.025, sz);
  C.rect(sx - hw, back, sx + hw, front, S.h);
  foot(sx - hw, back, sx + hw, front, '#222', 'stage');
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) B.box('stageBlack', 2.4, S.h * (k + 0.5) / 8, 0.4, sx + s * (hw + 1.4), S.h * (k + 0.5) / 16, back + 1 + k * 0.4);
  const TH = 13.5;
  const towers = [[sx - hw - 0.4, front - 0.4], [sx + hw + 0.4, front - 0.4], [sx - hw - 0.4, back + 0.4], [sx + hw + 0.4, back + 0.4]];
  for (const [x, z] of towers) { truss(V(x, 0, z), V(x, TH, z)); B.box('stageBlack', 1.2, 0.2, 1.2, x, 0.1, z); C.rect(x - 0.4, z - 0.4, x + 0.4, z + 0.4, TH); }
  truss(V(sx - hw - 0.4, TH, front - 0.4), V(sx + hw + 0.4, TH, front - 0.4));
  truss(V(sx - hw - 0.4, TH, back + 0.4), V(sx + hw + 0.4, TH, back + 0.4));
  for (const x of [sx - hw - 0.4, sx, sx + hw + 0.4]) truss(V(x, TH, front - 0.4), V(x, TH, back + 0.4));
  truss(V(sx - hw - 0.4, TH - 3.5, front - 0.6), V(sx + hw + 0.4, TH - 3.5, front - 0.6));  // lighting bar
  for (const s of [-1, 1]) {
    const roof = boxGeo(S.w + 2, 0.12, S.d / 2 + 1);
    roof.rotateX(-s * 0.12);
    B.add('stageBlack', roof, sx, TH + 0.8, sz + s * (S.d / 4 + 0.3));
  }
  // the headliner's banner hung under the front truss
  {
    const bn = signMaterial("DAMRU '26 · THE ROYAL CULTURAL EXTRAVAGANZA · NAVJOT AHUJA LIVE", { w: 2048, h: 120, bg: '#7d1a22', fg: '#ffd27a', font: 'bold 64px "Avenir Next", Arial', emissive: 1.0 });
    solo(bn, quadGeo(26, 1.52), sx, TH - 1.15, front - 0.2, 0, false);
    B.box('stageBlack', 26.4, 1.7, 0.08, sx, TH - 1.15, front - 0.27);
  }
  // LED wall (animated canvas)
  const led = document.createElement('canvas');
  led.width = 1024; led.height = 400;
  const lg = led.getContext('2d');
  const ledTex = new THREE.CanvasTexture(led);
  ledTex.colorSpace = THREE.SRGBColorSpace;
  const ledMat = new THREE.MeshBasicMaterial({ map: ledTex, toneMapped: false });
  ledMat.color.setScalar(1.6);
  const wall = solo(ledMat, quadGeo(26, 10.2), sx, S.h + 5.6, back + 0.35, 0, false);
  wall.userData.festLed = true;
  B.box('stageBlack', 27, 11, 0.3, sx, S.h + 5.6, back + 0.15);
  for (const s of [-1, 1]) {
    const x = sx + s * (hw + 7);
    truss(V(x - 3.4, 0, front - 2), V(x - 3.4, 12.5, front - 2));
    truss(V(x + 3.4, 0, front - 2), V(x + 3.4, 12.5, front - 2));
    truss(V(x - 3.4, 12.5, front - 2), V(x + 3.4, 12.5, front - 2));
    B.box('stageBlack', 6.6, 9, 0.3, x, 7.4, front - 2.2);
    for (const dx of [-3.4, 3.4]) C.rect(x + dx - 0.3, front - 2.3, x + dx + 0.3, front - 1.7, 12);
    // line-array speakers hanging beside the stage
    for (let k = 0; k < 8; k++) {
      const y = 12.4 - k * 0.62, tilt = k * 0.035;
      B.add('speaker', boxGeo(1.3, 0.55, 0.9), sx + s * (hw + 1.6), y, front - 0.2 + k * 0.015, 0, 1, 1, 1, tilt);
    }
    for (let k = 0; k < 3; k++) B.box('speaker', 1.2, 0.9, 1.0, sx + s * (hw - 1.5), S.h + 0.45 + k * 0.9, front - 1.2);
  }
  // fixtures on the lighting bar and PAR cans along the front edge
  const heads = [];
  for (let i = 0; i < 10; i++) {
    const x = sx - hw + 2 + i * (S.w - 4) / 9, y = TH - 4.1, z = front - 0.6;
    B.box('speaker', 0.45, 0.5, 0.45, x, y, z);
    B.add('headLens', new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), x, y - 0.27, z);
    heads.push(V(x, y - 0.3, z));
  }
  for (let i = 0; i < 16; i++) {
    const x = sx - hw + 1 + i * (S.w - 2) / 15;
    B.add('stageBlack', new THREE.CylinderGeometry(0.16, 0.16, 0.36, 10).rotateX(-0.9), x, S.h + 0.2, front - 0.3);
    B.add('parGlow', new THREE.CircleGeometry(0.14, 10).rotateX(-0.9 - PI / 2 + PI), x, S.h + 0.33, front - 0.18);
  }
  // band kit: drum riser, keyboards, mic stands, monitors
  B.box('stageBlack', 6, 0.6, 4, sx, S.h + 0.3, back + 3);
  // the drum kit on the riser (the drummer sits on the stool, facing the crowd)
  {
    M.drumShell = new THREE.MeshStandardMaterial({ color: 0x8e1620, roughness: 0.3, metalness: 0.25 });
    M.cymbal = new THREE.MeshStandardMaterial({ color: 0xd9a63c, roughness: 0.3, metalness: 0.8 });
    const R = S.h + 0.6, dz = back + 2.45, kx = sx - 2.2;  // a little to one side, so Navjot does not hide him
    const drum = (r, h, x, y, z, tilt = 0) => {
      B.add('drumShell', new THREE.CylinderGeometry(r, r, h, 20).rotateX(tilt), x, y, z);
      B.add('white', new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.006, 20).rotateX(tilt), x, y + (h / 2) * Math.cos(tilt), z + (h / 2) * Math.sin(tilt));
    };
    const pole = (x, z, y0, y1) => B.add('steel', new THREE.CylinderGeometry(0.012, 0.012, y1 - y0, 6), x, (y0 + y1) / 2, z);
    const cymbal = (r, x, y, z, tilt) => { B.add('cymbal', new THREE.CylinderGeometry(r * 0.08, r, 0.025, 20).rotateX(tilt), x, y, z); pole(x, z, R, y); };
    // bass drum, its front head facing the crowd
    B.add('drumShell', new THREE.CylinderGeometry(0.29, 0.29, 0.44, 24).rotateX(PI / 2), kx, R + 0.3, dz + 0.95);
    B.add('black', new THREE.CircleGeometry(0.285, 24), kx, R + 0.3, dz + 1.175);
    drum(0.17, 0.14, kx + 0.3, R + 0.62, dz + 0.5, -0.12); pole(kx + 0.3, dz + 0.5, R, R + 0.55);  // snare
    drum(0.13, 0.16, kx + 0.17, R + 0.82, dz + 0.82, -0.45); drum(0.14, 0.17, kx - 0.17, R + 0.82, dz + 0.82, -0.45);  // rack toms
    drum(0.2, 0.36, kx - 0.5, R + 0.42, dz + 0.55); for (const [lx, lz] of [[-0.66, 0.42], [-0.34, 0.42], [-0.5, 0.72]]) pole(kx + lx, dz + lz, R, R + 0.3);  // floor tom
    cymbal(0.18, kx + 0.62, R + 0.92, dz + 0.42, 0); cymbal(0.18, kx + 0.62, R + 0.95, dz + 0.42, 0);  // hi-hat
    cymbal(0.24, kx + 0.58, R + 1.32, dz + 0.95, -0.3);  // crash
    cymbal(0.27, kx - 0.68, R + 1.18, dz + 0.85, -0.25);  // ride
    B.add('black', new THREE.CylinderGeometry(0.17, 0.17, 0.07, 14), kx, R + 0.52, dz); pole(kx, dz, R, R + 0.5);  // stool
  }
  // --- the royal Rajasthani palace stage ---
  // (as on the festival website)
  {
    M.sandstone = new THREE.MeshStandardMaterial({ color: 0xd98a73, roughness: 0.75 });
    M.domeCream = new THREE.MeshStandardMaterial({ color: 0xf1dcc0, roughness: 0.6 });
    M.kalash = new THREE.MeshStandardMaterial({ color: 0xe0a92a, metalness: 0.6, roughness: 0.35 });
    const chhatri = (x, y, z, w) => {
      B.box('sandstone', w + 0.4, 0.3, w + 0.4, x, y + 0.15, z);
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) B.add('sandstone', new THREE.CylinderGeometry(0.13, 0.16, w * 0.62, 8), x + dx * w * 0.4, y + 0.3 + w * 0.31, z + dz * w * 0.4);
      B.box('sandstone', w + 0.6, 0.22, w + 0.6, x, y + 0.42 + w * 0.62, z);  // the eave
      B.add('domeCream', new THREE.SphereGeometry(w * 0.5, 20, 12, 0, PI * 2, 0, PI / 2), x, y + 0.53 + w * 0.62, z);
      B.add('kalash', new THREE.CylinderGeometry(0.02, 0.09, 0.45, 8), x, y + 0.75 + w * 1.12, z);  // the finial
      B.add('kalash', new THREE.SphereGeometry(0.1, 10, 8), x, y + 0.62 + w * 1.12, z);
    };
    for (const s2 of [-1, 1]) chhatri(sx + s2 * (hw + 7), 12.6, front - 2, 3.4);
    // the crest over the LED wall
    B.box('sandstone', 27.6, 0.9, 0.6, sx, S.h + 11.55, back + 0.2);
    for (const dx of [-9, 0, 9]) chhatri(sx + dx, S.h + 12.0, back + 0.2, dx ? 2.0 : 2.8);
    for (const s2 of [-1, 1]) B.box('sandstone', 0.9, 11.2, 0.6, sx + s2 * 13.9, S.h + 5.6, back + 0.2);
  }
  const puppets = [];
  for (const [dx, kind, ph] of [[-18.4, 'drummer', 0], [-15.6, 'dancer', 1.3], [15.6, 'dancer', 2.1], [18.4, 'drummer', 0.6]]) {
    const pz = makePuppet(kind, ph);
    pz.group.position.set(sx + dx, S.h + 0.25, back + 3.8);
    pz.group.rotation.y = -Math.sign(dx) * 0.25;
    dyn.add(pz.group);
    puppets.push(pz);
    B.add('stageBlack', new THREE.CylinderGeometry(0.02, 0.02, 13.5 - (S.h + 9.45), 4), sx + dx, (13.5 + S.h + 9.45) / 2, back + 3.8);  // the rope to the roof
  }

  // an amp behind the guitarist
  B.box('black', 0.75, 0.6, 0.35, sx + 5.9, S.h + 0.3, front - 5.3);
  B.box('speaker', 0.68, 0.42, 0.02, sx + 5.9, S.h + 0.28, front - 5.12);
  B.box('black', 1.8, 0.12, 0.5, sx - 8, S.h + 1.0, back + 4); B.box('darkMetal', 0.06, 1.0, 0.06, sx - 8, S.h + 0.5, back + 4);
  for (const dx of [-4, 0, 4]) {
    if (dx) B.add('darkMetal', new THREE.CylinderGeometry(0.015, 0.015, 1.6, 6), sx + dx, S.h + 0.8, front - 2.5);
    B.add('speaker', boxGeo(0.7, 0.35, 0.5), sx + dx, S.h + 0.2, front - 1.0, 0, 1, 1, 1, -0.5);
  }
  // Navjot's mic on a boom stand, reaching back to his mouth over the guitar
  {
    const base = V(sx, S.h, front - 2.3), top = V(sx, S.h + 1.32, front - 2.3), mic = V(sx, S.h + 1.62, front - 2.82);
    B.add('darkMetal', new THREE.CylinderGeometry(0.2, 0.22, 0.03, 16), base.x, base.y + 0.015, base.z);
    B.add('darkMetal', barGeo(base, top, 0.014, 6));
    B.add('darkMetal', barGeo(top, mic, 0.01, 6));
    B.add('black', new THREE.CylinderGeometry(0.018, 0.014, 0.13, 10).rotateX(-1.2), mic.x, mic.y - 0.02, mic.z + 0.05);
    B.add('steel', new THREE.SphereGeometry(0.03, 12, 8), mic.x, mic.y + 0.005, mic.z - 0.01);
  }
  // crowd barrier, front-of-house tent, light towers
  for (let x = sx - hw - 1; x < sx + hw + 1; x += 2) {
    B.box('steel', 2.0, 0.06, 0.06, x + 1, 1.15, front + 2.6);
    B.box('steel', 2.0, 0.05, 0.05, x + 1, 0.3, front + 2.6);
    for (let k = 0; k < 6; k++) B.box('steel', 0.03, 0.85, 0.03, x + 0.2 + k * 0.33, 0.72, front + 2.6);
    B.box('steel', 0.05, 0.05, 1.2, x + 0.1, 0.03, front + 2.6);
  }
  C.rect(sx - hw - 1, front + 2.5, sx + hw + 1, front + 2.7, 1.2);
  {
    const fx = sx + 13, fz = -205;
    for (const [dx, dz] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) { B.add('darkMetal', new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), fx + dx, 1.3, fz + dz); C.circle(fx + dx, fz + dz, 0.1); }
    const r = new THREE.ConeGeometry(4.6, 1.2, 4, 1, true); r.rotateY(PI / 4); r.scale(1, 1, 0.7);
    B.add('tent', r, fx, 3.2, fz);
    B.box('black', 4.4, 0.9, 1.2, fx, 0.45, fz + 0.3);
    B.box('darkMetal', 4.0, 0.12, 1.0, fx, 1.0, fz + 0.2);
    C.rect(fx - 2.2, fz - 0.3, fx + 2.2, fz + 0.9, 1);
    foot(fx - 3, fz - 2, fx + 3, fz + 2, '#eee', 'canopy');
  }
  for (const x of [sx - 35, sx + 35]) {
    const z = -212;
    truss(V(x, 0, z), V(x, 10, z));
    B.box('truss', 2.4, 0.3, 0.4, x, 10, z);
    for (const dx of [-0.8, 0, 0.8]) { B.box('speaker', 0.4, 0.4, 0.5, x + dx, 9.7, z - 0.2); B.add('headLens', new THREE.CircleGeometry(0.14, 10).rotateY(PI), x + dx, 9.7, z - 0.46); }
    C.rect(x - 0.4, z - 0.4, x + 0.4, z + 0.4, 10);
  }
  // festoon poles and strings round the audience area
  {
    const x0 = sx - 35, x1 = sx + 35, z0 = -244, z1 = -186;
    const poles = [];
    for (let x = x0; x <= x1; x += 10) poles.push(V(x, 6, z1), V(x, 6, z0 + 6));
    for (let z = z0 + 6; z <= z1; z += 10) poles.push(V(x0, 6, z), V(x1, 6, z));
    const seen = new Set();
    for (const p of poles) {
      const k = `${p.x},${p.z}`; if (seen.has(k)) continue; seen.add(k);
      B.add('darkMetal', new THREE.CylinderGeometry(0.06, 0.08, 6, 6), p.x, 3, p.z);
      C.circle(p.x, p.z, 0.12);
    }
    for (let x = x0; x < x1; x += 10) { lights(V(x, 5.9, z1), V(x + 10, 5.9, z1)); lights(V(x, 5.9, z0 + 6), V(x + 10, 5.9, z0 + 6)); }
    for (let z = z0 + 6; z < z1; z += 10) { lights(V(x0, 5.9, z), V(x0, 5.9, z + 10)); lights(V(x1, 5.9, z), V(x1, 5.9, z + 10)); }
    // criss-cross strings over the crowd
    const st = (x1 - x0) / 4;
    for (let x = x0; x < x1 - 0.1; x += st) { lights(V(x, 5.9, z1), V(x + st, 5.9, z0 + 6), { sag: 1.6 }); lights(V(x + st, 5.9, z1), V(x, 5.9, z0 + 6), { sag: 1.6 }); }
  }

  // --- food & game stalls ---
  const passes = [];
  const stallFronts = [];
  STALLS.forEach(([name, kind, colour], i) => {
    const row = STALL_ROWS[i < STALL_X.length ? 0 : 1];
    const x = STALL_X[i % STALL_X.length], z = row.z;
    const nz = -row.face;  // the counter side, towards the aisle
    const yaw = nz < 0 ? PI : 0;
    const W = 7, D = 3.6, H = 2.6;
    const key = 'stall' + i;
    M[key] = canvasMaterial(256, 256, (g) => {
      for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? '#fbf7ef' : colour; g.fillRect(s * 32, 0, 32, 256); }
    });
    // posts, back and side panels, counter
    for (const dx of [-W / 2, W / 2]) for (const dz of [-D / 2, D / 2]) B.add('darkMetal', new THREE.CylinderGeometry(0.05, 0.05, H + 0.4, 6), x + dx, (H + 0.4) / 2, z + dz);
    B.box('cloth', W, H, 0.05, x, H / 2, z - nz * D / 2);
    for (const dx of [-W / 2, W / 2]) B.box('cloth', 0.05, H - 0.2, D, x + dx, (H - 0.2) / 2, z);
    B.box('counterWood', W - 0.6, 1.0, 0.7, x, 0.5, z + nz * (D / 2 - 0.4));
    B.add(key, boxGeo(W - 0.6, 0.85, 0.02), x, 0.5, z + nz * (D / 2 - 0.04));
    // striped gable roof
    for (const s of [-1, 1]) {
      const r = boxGeo(W + 0.6, 0.05, D / 2 + 0.5);
      r.rotateX(s * 0.38);
      B.add(key, r, x, H + 0.55, z + s * (D / 4 + 0.15));
    }
    // sign board over the counter
    const sign = signMaterial(name.toUpperCase(), { w: 1024, h: 200, bg: colour, fg: '#ffffff', font: 'bold 116px "Avenir Next", Arial', emissive: 0.75 });
    solo(sign, quadGeo(5.2, 1.0), x, H + 0.35, z + nz * (D / 2 + 0.55), yaw, false);
    B.box('darkMetal', 5.4, 0.08, 0.08, x, H - 0.2, z + nz * (D / 2 + 0.55));
    // what's on the counter
    if (kind === 'food') {
      for (const dx of [-2, -0.7, 0.7, 2]) B.add(R() < 0.5 ? 'steel' : 'terracotta', new THREE.CylinderGeometry(0.22, 0.18, 0.32, 12), x + dx, 1.16, z + nz * (D / 2 - 0.45));
      B.add('steel', new THREE.CylinderGeometry(0.35, 0.35, 0.5, 14), x - 2.2, 1.0, z);
      B.box('white', 1.2, 0.8, 0.6, x + 2, 0.4, z - nz * 0.6);
    } else {
      for (let k = 0; k < 14; k++) B.add(['balloonR', 'balloonY', 'balloonB', 'balloonG'][k % 4], new THREE.SphereGeometry(0.16, 8, 6), x - 2.6 + (k % 7) * 0.85, 1.6 + Math.floor(k / 7) * 0.5, z - nz * (D / 2 - 0.12));
      for (let k = 0; k < 6; k++) B.box(['balloonR', 'balloonY', 'balloonB'][k % 3], 0.3, 0.3, 0.3, x - 1.5 + k * 0.6, 1.2, z + nz * (D / 2 - 0.45));
    }
    // bulbs along the front edge of the roof
    lights(V(x - W / 2, H + 0.2, z + nz * (D / 2 + 0.05)), V(x + W / 2, H + 0.2, z + nz * (D / 2 + 0.05)), { sag: 0.25, step: 0.4 });
    C.rect(x - W / 2, z - D / 2, x + W / 2, z + D / 2, H);
    foot(x - W / 2, z - D / 2, x + W / 2, z + D / 2, colour, 'stall');
    stallFronts.push({ x, z: z + nz * (D / 2 + 1.2), name, kind, i });
    if (PASS_STALLS.includes(i)) {
      const card = solo(M.gold, boxGeo(0.5, 0.32, 0.03), x, 1.85, z + nz * (D / 2 - 0.4), 0, false);
      card.userData.noExport = true;
      card.visible = false;
      passes.push({ x, z: z + nz * (D / 2 + 1.0), mesh: card, name, got: false, i });
    }
  });
  // zig-zag strings and lanterns over the aisle, tables at the east end of it
  {
    const zs = STALL_ROWS[0].z - 1.85 - 0.2, zn = STALL_ROWS[1].z + 1.85 + 0.2;
    for (let k = 0; k < STALL_X.length; k++) {
      const x = STALL_X[k];
      lights(V(x - 3.5, 3.4, zs), V(x + 1, 3.4, zn), { sag: 1.0, lanterns: 9 });
      lights(V(x + 1, 3.4, zn), V(x + 5.5, 3.4, zs), { sag: 1.0, lanterns: 9 });
    }
    for (const [dx, dz] of [[-4, -3], [4, -3], [-4, 3], [4, 3], [0, 0]]) {
      const x = STALL_X[STALL_X.length - 1] + 9 + dx, z = (zs + zn) / 2 + dz;
      B.add('tableTop', new THREE.CylinderGeometry(0.7, 0.7, 0.05, 16), x, 0.75, z);
      B.add('darkMetal', new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6), x, 0.37, z);
      B.add('darkMetal', new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), x, 1.2, z);
      const um = new THREE.ConeGeometry(1.4, 0.5, 8, 1, true);
      B.add(dx === 0 ? 'cloth' : `stall${(dx + 4) / 2 | 0}`, um, x, 2.45, z);
      C.circle(x, z, 0.7);
    }
  }

  // --- DAMRU '26 arch on Gate 2 ---
  // marigold-wrapped pillars round the two brick gate posts, the banner across the gate above them
  {
    const z = 0, x0 = WALL.gateX0 - 0.7, x1 = WALL.gateX1 + 0.7, cx = (x0 + x1) / 2;  // everything centred on the gate
    for (const x of [x0, x1]) {
      B.box('marigold', 1.5, 7.5, 1.5, x, 3.75, z);
      for (let y = 0.4; y < 7.4; y += 0.5) B.add('marigoldY', new THREE.TorusGeometry(0.82, 0.09, 6, 16).rotateX(PI / 2), x, y, z);
      C.rect(x - 0.75, z - 0.75, x + 0.75, z + 0.75, 7.5);
    }
    B.box('marigold', x1 - x0 + 1.5, 1.6, 0.6, cx, 8.0, z);
    const sign = signMaterial('RISHIHOOD UNIVERSITY', { w: 1024, h: 140, bg: '#7d1a22', fg: '#ffd27a', font: 'bold 84px "Avenir Next", Arial', emissive: 1.0 });
    solo(sign, quadGeo(13.6, 1.5), cx, 8.0, z + 0.32, 0, false);  // seen from the road outside
    solo(sign, quadGeo(13.6, 1.5), cx, 8.0, z - 0.32, PI, false);  // seen from inside the campus
    // the Damru logo on a crest above the beam, both sides
    const logo = logoSign({ w: 1024, h: 600, bg: '#fee6b6', logo: 'damru_logo_maroon.png', emissive: 0.45, box: [0.05, 0.05, 0.9, 0.9] });
    B.box('marigold', 8.3, 5.0, 0.5, cx, 11.25, z);
    for (const [dz, yaw] of [[0.27, 0], [-0.27, PI]]) solo(logo, quadGeo(7.8, 4.55), cx, 11.25, z + dz, yaw, false);
    lights(V(cx - 4.15, 13.75, z), V(cx + 4.15, 13.75, z), { sag: 0.04, step: 0.3 });
    strands(V(x0 + 0.8, 7.1, z + 0.4), V(x1 - 0.8, 7.1, z + 0.4), 0.4, 1.1);
    strands(V(x0 + 0.8, 7.1, z - 0.4), V(x1 - 0.8, 7.1, z - 0.4), 0.4, 1.1);
    lights(V(x0, 8.85, z), V(x1, 8.85, z), { sag: 0.05, step: 0.3 });
    garland(V(cx - 6.6, 3.3, -0.3), V(cx + 6.6, 3.3, -0.3), 0.6);
  }
  // --- Damru event posters ---
  const boards = [];
  // the 17 event posters (one texture, 6 x 3)
  {
    const tx = tex('damru_posters.jpg', { repeat: false });
    M.posters = new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.5, roughness: 0.55 });
    const NP = 17, PW = 1.4, PH = PW * 411 / 255;
    let next = 0;
    const posterGeo = (i, w = PW, h = PH) => {
      const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
      const c = i % 6, r = Math.floor(i / 6), u0 = c / 6 + 0.5 / 1536, u1 = (c + 1) / 6 - 0.5 / 1536;
      const v1 = 1 - r / 3 - 0.5 / 1236, v0 = 1 - (r + 1) / 3 + 0.5 / 1236;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + uv.getX(k) * (u1 - u0), v0 + uv.getY(k) * (v1 - v0));
      return g;
    };
    // local (dx, dz) in front of / along a board turned by yaw (the board faces +z before turning)
    const at = (x, z, yaw, dx, dz) => [x + dx * Math.cos(yaw) + dz * Math.sin(yaw), z - dx * Math.sin(yaw) + dz * Math.cos(yaw)];
    const block = (x, z, yaw, hw, hd, h) => {
      const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw));
      const ex = hw * c + hd * s, ez = hw * s + hd * c;
      C.rect(x - ex, z - ez, x + ex, z + ez, h);
    };
    // spots to stand at in front of a board (every ~4 m along it, 2.4 m out), for the E prompt
    const standPoints = (x, z, yaw, L, sides) => {
      const pts = [], n = Math.max(1, Math.round(L / 4));
      for (const side of sides) for (let k = 0; k < n; k++) {
        const [ix, iz] = at(x, z, yaw, (k - (n - 1) / 2) * (L / n), side * 2.4);
        pts.push({ x: ix, z: iz });
      }
      return pts;
    };
    // an event board on the grass
    const eventBoard = (x, z, yaw, title, front, back = null, s = 1) => {
      const n = front.length, w = 1.3 * s, h = w * 411 / 255, gap = 0.22 * s, L = n * w + (n + 1) * gap, y = 0.45 * s + h / 2;
      const post = Math.max(0.12, 0.08 * s), top = y + h / 2 + 1.0 * s;
      B.add('stageBlack', boxGeo(L, h + 0.5 * s, 0.12), x, y + 0.05 * s, z, yaw);
      for (const e of [-1, 1]) {
        const [lx, lz] = at(x, z, yaw, e * (L / 2 - 0.15 * s), 0);
        B.add('darkMetal', boxGeo(post, top, 0.25 * Math.max(1, s * 0.6)), lx, top / 2, lz, yaw);
      }
      const header = signMaterial(`DAMRU '26 · ${title}`, { w: 2048, h: 160, bg: '#7d1a22', fg: '#ffd27a', font: 'bold 92px "Avenir Next", Arial', emissive: 0.9 });
      const hw = L - 0.2 * s, hh = hw * 160 / 2048, hy = y + h / 2 + 0.25 * s + hh / 2;
      for (const [side, list] of back ? [[1, front], [-1, back]] : [[1, front]]) {
        list.forEach((ev, k) => {
          const [px, pz] = at(x, z, yaw, (k - (n - 1) / 2) * (w + gap) * side, side * 0.065);
          B.add('posters', posterGeo(ev, w, h), px, y, pz, yaw + (side < 0 ? PI : 0));
        });
        const [hx, hz] = at(x, z, yaw, 0, side * 0.065);
        solo(header, quadGeo(hw, hh), hx, hy, hz, yaw + (side < 0 ? PI : 0), false);
      }
      B.add('stageBlack', boxGeo(L, hh + 0.1 * s, 0.1), x, hy, z, yaw);
      const [ax, az] = at(x, z, yaw, -L / 2, 0.2), [bx, bz] = at(x, z, yaw, L / 2, 0.2);
      lights(V(ax, hy + hh / 2 + 0.12, az), V(bx, hy + hh / 2 + 0.12, bz), { sag: 0.12 * s, step: 0.35 });
      block(x, z, yaw, L / 2, 0.16, hy + 0.5);
      foot(...at(x, z, yaw, -L / 2, -0.3), ...at(x, z, yaw, L / 2, 0.3), '#7d1a22', 'stall');
      boards.push({ title, list: back ? front.concat(back) : front, points: standPoints(x, z, yaw, L, back ? [1, -1] : [1]), x, z, r: L / 2 + 2.6 });
    };
    // A big banner hung on a building face
    const banner = (x, z, yaw, w, y, out = 0.5, ev = null) => {
      const h = w * 411 / 255;
      const [fx, fz] = at(x, z, yaw, 0, -0.05);
      B.add('darkMetal', boxGeo(w + 0.3, h + 0.3, 0.06), fx, y, fz, yaw);
      for (const s of [-1, 1]) {  // the steel rods it hangs from
        for (const dy of [h / 2 + 0.1, -h / 2 - 0.1]) {
          const [rx, rz] = at(x, z, yaw, s * w / 2, -out / 2);
          B.add('steel', boxGeo(0.08, 0.08, out), rx, y + dy, rz, yaw);
        }
      }
      B.add('posters', posterGeo(ev === null ? next++ % NP : ev, w, h), x, y, z, yaw);
    };
    // on the buildings
    for (const x of [-106, -89, -72]) banner(x, -23.7, 0, 4.6, 9.0);
    for (const x of [-106, -89, -72]) banner(x, -83.3, PI, 4.6, 9.0);
    for (const x of [-174, -158]) banner(x, -25.7, 0, 5.2, 15);
    for (const z of [-30, -46, -62]) banner(-20.8, z, -PI / 2, 6.0, 17.5);
    // Residency 1 and Residency 2
    for (const z of [-106, -126.4]) banner(-138.65, z, PI / 2, 8, 21, 1.35);
    for (const z of [-165.7, -186.1]) banner(-138.65, z, PI / 2, 8, 21, 1.35);
    // Learners Arena
    banner(-20.3, -192.9, -PI / 2, 5.6, 10.8, 0.4);
    // and a billboard on its roof facing the north ground
    {
      const x = -17.5, z = -192.9, yaw = -PI / 2, roofY = 16, w = 4.4, h = w * 411 / 255, gap = 0.45;
      const list = [7, 1, 16], L = list.length * w + (list.length + 1) * gap, y = roofY + 1.6 + h / 2;
      B.add('stageBlack', boxGeo(L, h + 0.9, 0.2), x, y + 0.15, z, yaw);
      list.forEach((ev, k) => {
        const [px, pz] = at(x, z, yaw, (k - (list.length - 1) / 2) * (w + gap), 0.11);
        B.add('posters', posterGeo(ev, w, h), px, y, pz, yaw);
      });
      const top = y + h / 2 + 0.6;
      for (let k = 0; k <= 4; k++) {  // legs and braces down to the roof
        const t = -L / 2 + 0.3 + k * (L - 0.6) / 4;
        const [lx, lz] = at(x, z, yaw, t, -0.3), [bx, bz] = at(x, z, yaw, t, -2.6);
        B.add('steel', boxGeo(0.22, top - roofY, 0.22), lx, (roofY + top) / 2, lz, yaw);
        B.add('steel', barGeo(V(bx, roofY, bz), V(lx, y + h / 3, lz), 0.07, 6));
      }
      B.add('steel', boxGeo(L, 0.16, 1.2), x, roofY + 1.3, z, yaw);  // walkway along the bottom
      const [ax, az] = at(x, z, yaw, -L / 2, 0.5), [bx, bz] = at(x, z, yaw, L / 2, 0.5);
      lights(V(ax, top, az), V(bx, top, bz), { sag: 0.15, step: 0.4 });
    }
    // big event boards on the grounds (press E at one to see its events)
    eventBoard(-118.5, -170, PI / 2, 'MUSIC & DANCE', [1, 11, 16], [10, 7, 13], 2.2);  // north ground, west side
    eventBoard(-47.5, -170, -PI / 2, 'STAGE, FASHION & MUN', [9, 8, 14, 15], [15, 14, 8, 9], 2.2);  // north ground, east side
    eventBoard(-60, -128, -PI / 2, 'TOP EVENTS', [2, 0, 12, 6], [14, 7, 1, 16], 2.4);  // the south lawn, facing the stalls
    // the smaller boards by Gate 2 and round Central Park
    eventBoard(-75, -2.5, PI, 'HIGHLIGHTS', [14, 0, 7, 15], null, 1.3);  // on the lawn by Gate 2, facing the avenue
    eventBoard(-97, -97.5, 0, 'TECH & STARTUPS', [0, 3, 4, 5], [5, 4, 3, 0], 1.5);  // Central Park, across from Block C
    eventBoard(-42.5, -142, PI / 2, 'ESPORTS', [2, 6, 12], [12, 6, 2], 1.4);  // Central Park, by the east road

    // --- Navjot Ahuja, by the stage ---
    // the two live photos fill the two big screens either side of the stage
    [1, 2].forEach((k, i) => {
      const t = tex(`navjot_live${k}.jpg`, { repeat: false });
      const mat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false });
      mat.color.setScalar(1.05);
      const g = quadGeo(6.2, 8.6), uv = g.attributes.uv, cut = (1 - (6.2 / 8.6) / 0.75) / 2;
      for (let j = 0; j < uv.count; j++) uv.setX(j, cut + uv.getX(j) * (1 - 2 * cut));
      solo(mat, g, STAGE.x + (i ? 1 : -1) * (STAGE.w / 2 + 7), 7.4, STAGE.z + STAGE.d / 2 - 2.0, 0, false);
    });
  }

  // registration desk for the wristbands
  {
    const [x, z] = REG_DESK;
    B.box('cloth', 3, 1.0, 0.8, x, 0.5, z);
    for (const [dx, dz] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]]) B.add('darkMetal', new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), x + dx, 1.3, z + dz);
    const r = new THREE.ConeGeometry(2.8, 0.8, 4, 1, true); r.rotateY(PI / 4); r.scale(1, 1, 0.75);
    B.add('stall4', r, x, 2.95, z);
    const sign = signMaterial('WRISTBANDS', { w: 1024, h: 200, bg: '#7d1a22', fg: '#ffd27a', font: 'bold 120px "Avenir Next", Arial', emissive: 0.9 });
    solo(sign, quadGeo(3, 0.6), x + 1.5, 2.3, z, PI / 2, false);
    C.rect(x - 1.5, z - 0.4, x + 1.5, z + 0.4, 1.0);
  }

  // --- strings along the roads and the dhol circle ---
  const lampLine = (pts) => { for (let i = 0; i < pts.length - 1; i++) lights(pts[i], pts[i + 1], { sag: 0.9, lanterns: 14 }); };
  { const p = []; for (let x = -191.5; x < -48; x += 18) p.push(V(x, 7.6, -6.3)); lampLine(p); }
  { const p = []; for (let z = -30; z > -280; z -= 20) p.push(V(-39.2, 7.6, z)); lampLine(p); }
  { const p = []; for (let z = -100; z > -270; z -= 26) p.push(V(-128.8, 7.6, z)); lampLine(p); }
  // the passage between Block B and Block C, east of the skybridges
  {
    const posts = [];
    for (const [x, z] of [[-103, -45.3], [-94, -58.7], [-85, -45.3], [-76, -58.7], [-67, -45.3], [-58, -58.7], [-52, -45.3]]) posts.push(V(x, 4.05, z));
    const clear = (p) => p.x > SKYBRIDGES[1].c + SKYBRIDGES[1].w / 2 + 1;
    for (let k = 0; k < posts.length - 1; k++) if (clear(posts[k]) && clear(posts[k + 1])) lights(posts[k], posts[k + 1], { sag: 0.45, keys: ['bulbWarm', 'bulbAmber', 'bulbWarm'] });
    for (let x = -104; x < -68; x += 6) lights(V(x, 6.6, -44.4), V(x + 3, 6.6, -59.6), { sag: 0.8, keys: ['bulbWarm', 'bulbPink', 'bulbAmber'] }), lights(V(x + 3, 6.6, -59.6), V(x + 6, 6.6, -44.4), { sag: 0.8, keys: ['bulbWarm', 'bulbBlue', 'bulbAmber'] });
  }
  // a string of bulbs along the edge of the Nescafé awning
  lights(V(-139.2, 2.9, -151.9), V(-131.3, 2.9, -151.9), { sag: 0.2, keys: ['bulbWarm', 'bulbAmber'] });
  {
    const [x, z] = DHOL;
    const rang = canvasMaterial(512, 512, (g) => {
      const c = 256, cols = ['#ff7a1a', '#ffd000', '#e6194b', '#3cb44b', '#4363d8', '#f58231', '#ffffff'];
      for (let r = 7; r > 0; r--) {
        g.fillStyle = cols[r % cols.length];
        g.beginPath();
        for (let a = 0; a <= 64; a++) { const t = (a / 64) * PI * 2, rr = r * 34 + (r % 2 ? 10 : 6) * Math.cos(t * (r % 2 ? 8 : 12)); g.lineTo(c + Math.cos(t) * rr, c + Math.sin(t) * rr); }
        g.fill();
      }
      g.fillStyle = '#7d1a22'; g.beginPath(); g.arc(c, c, 26, 0, PI * 2); g.fill();
    }, { transparent: true });
    rang.alphaTest = 0.1;
    solo(rang, new THREE.CircleGeometry(3.2, 48).rotateX(-PI / 2), x, 0.07, z, 0, false).receiveShadow = true;
    for (let a = 0; a < 8; a++) {
      const t = (a / 8) * PI * 2, px = x + Math.cos(t) * 7, pz = z + Math.sin(t) * 7;
      B.add('darkMetal', new THREE.CylinderGeometry(0.05, 0.06, 4.5, 6), px, 2.25, pz);
      C.circle(px, pz, 0.1);
      const t2 = ((a + 1) / 8) * PI * 2;
      lights(V(px, 4.4, pz), V(x + Math.cos(t2) * 7, 4.4, z + Math.sin(t2) * 7), { sag: 0.5, lanterns: 6 });
      lights(V(px, 4.4, pz), V(x, 6.5, z), { sag: 0.4, keys: ['bulbAmber', 'bulbWarm', 'bulbPink'] });
    }
    B.add('darkMetal', new THREE.CylinderGeometry(0.06, 0.06, 6.6, 6), x + 0.01, 3.3, z + 0.01);
    for (const k of lanternKeys) lantern(x + (k === 'lanternRed' ? 0.5 : -0.4), 6.4, z + (k === 'lanternYellow' ? 0.5 : -0.3), k);
  }

  // --- moving parts ---
  // stage beams: additive cones from the moving heads
  const beams = [];
  const beamGeo = new THREE.ConeGeometry(2.4, 26, 20, 1, true);
  beamGeo.translate(0, -13, 0);
  const beamCols = [0xff3d7f, 0x4fa8ff, 0xffc04a, 0x8a5bff, 0x3dffb0];
  if (quality !== 'low') heads.forEach((p, i) => {
    const m = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: beamCols[i % beamCols.length], transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    m.position.copy(p);
    m.userData.noExport = true;
    m.frustumCulled = false;
    dyn.add(m);
    beams.push(m);
  });
  // a few real lights
  const plights = [];
  const addLight = (c, i, d, x, y, z) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); dyn.add(l); plights.push(l); return l; };
  const stageLight = quality === 'low' ? null : addLight(0xff7aa8, 400, 60, sx, 10, front + 6);
  if (quality !== 'low') {
    addLight(0xffb066, 90, 30, STALL_X[1], 6, -121);
    addLight(0xffa040, 50, 18, DHOL[0], 7, DHOL[1]);
    addLight(0xffb070, 40, 18, (WALL.gateX0 + WALL.gateX1) / 2, 9, -2);
    // the Atrium, the B-C passage and the Nescafé store
    for (const [x, z, i] of [[-128, -56, 60], [-80, -52, 60], [-135.3, -153, 30]]) {
      const l = new THREE.PointLight(0xffc27a, i, 24, 2); l.position.set(x, 5, z); dyn.add(l);
    }
  }

  // fireworks
  const fireworks = new Fireworks(dyn, quality);
  // concert crowd
  const crowd = concertCrowd(dyn, R, quality, front);

  // LED wall drawing
  let ledClock = 0, ledFrame = 0;
  const ledLogo = logoImage('damru_logo_gold.png');
  const layer = document.createElement('canvas');
  layer.width = led.width; layer.height = led.height;
  const ly = layer.getContext('2d');
  let layerKey = '';
  function drawLayer(live) {
    const W = layer.width, H = layer.height, key = (live ? 'live' : 'soon') + (ledLogo.naturalWidth ? 'L' : '');
    if (key === layerKey) return;
    layerKey = key;
    ly.clearRect(0, 0, W, H);
    ly.textAlign = 'center'; ly.textBaseline = 'middle';
    ly.shadowColor = '#000'; ly.shadowBlur = 18;
    if (ledLogo.complete && ledLogo.naturalWidth) {
      const lh = H * 0.62, lw = lh * ledLogo.naturalWidth / ledLogo.naturalHeight;
      ly.drawImage(ledLogo, (W - lw) / 2, H * 0.04, lw, lh);
    } else {
      ly.fillStyle = '#ffe2a8'; ly.font = 'bold 150px Georgia, serif';
      ly.fillText('DAMRU', W / 2, H * 0.36);
    }
    ly.font = 'bold 58px "Avenir Next", Arial'; ly.fillStyle = '#ffffff';
    ly.fillText('NAVJOT AHUJA', W / 2, H * 0.73);
    ly.font = 'bold 30px "Avenir Next", Arial'; ly.fillStyle = '#ffd27a';
    ly.fillText(live ? "LIVE IN CONCERT · THE VOICE OF 'KHAT'" : "LIVE TONIGHT AT DAMRU '26 · THE VOICE OF 'KHAT'", W / 2, H * 0.88);
    ly.shadowBlur = 0;
  }
  ledLogo.onload = () => { layerKey = ''; drawLed(0, 0.2); };
  function drawLed(t, level) {
    const W = led.width, H = led.height;
    const hue = (t * 8) % 360;  // the colours drift slowly
    const gr = lg.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, `hsl(${hue},70%,${12 + level * 6}%)`);
    gr.addColorStop(1, `hsl(${(hue + 120) % 360},75%,${9 + level * 5}%)`);
    lg.fillStyle = gr; lg.fillRect(0, 0, W, H);
    // equaliser bars
    const n = 48;
    for (let i = 0; i < n; i++) {
      const v = (0.3 + 0.7 * Math.abs(Math.sin(t * (2 + level * 3) + i * 0.7) * Math.sin(t * 1.3 + i * 0.23))) * (0.35 + level * 0.5);
      lg.fillStyle = `hsla(${(hue + i * 6) % 360},90%,58%,0.8)`;
      lg.fillRect(i * (W / n) + 2, H - v * H * 0.55, W / n - 4, v * H * 0.55);
    }
    drawLayer(level > 0.6);
    lg.drawImage(layer, 0, 0);
    ledTex.needsUpdate = true;
  }
  drawLed(0, 0.2);

  return {
    passes, stallFronts, crowd, fireworks, heads, lights: plights, boards, puppets,
    stageFront: { x: sx, z: front + 8 },
    // level: 0 quiet .. 1 full concert
    update(t, dt, level, camPos) {
      // the fairy lights, lanterns and stage lamps burn steadily
      M.parGlow.emissiveIntensity = 2 + level * 2.5;
      beams.forEach((b, i) => {
        const sp = 0.6 + level * 1.4;
        b.rotation.x = i % 2 ? -(2.45 + 0.3 * Math.sin(t * sp * 0.9 + i * 0.8)) : -(0.5 + 0.35 * Math.sin(t * sp * 0.9 + i * 0.8));
        b.rotation.z = 0.6 * Math.sin(t * sp * 0.7 + i * 1.3);
        b.material.opacity = 0.05 + level * 0.09;
        b.visible = level > 0.05;
      });
      if (stageLight) {
        stageLight.intensity = 250 + level * 650;  // a steady warm wash that comes up for the concert
      }
      for (const p of passes) if (p.mesh.visible) { p.mesh.rotation.y = t * 2.4; p.mesh.position.y = 1.85 + Math.sin(t * 3 + p.i) * 0.08; }
      ledClock += dt;
      if (ledClock > 1 / 12) { ledClock = 0; ledFrame++; if (!camPos || Math.hypot(camPos.x - sx, camPos.z - sz) < 170) drawLed(t, level); }
      fireworks.update(dt, level);
      // the kathputli puppets, when you are near enough to see them
      if (!camPos || Math.hypot(camPos.x - sx, camPos.z - sz) < 150) for (const pz of puppets) pz.update(t);
      crowd.update(t, level, camPos, this.view);
    },
  };
}

// --- fireworks ---
class Fireworks {
  constructor(parent, quality) {
    this.N = quality === 'low' ? 1500 : 4000;
    const N = this.N;
    this.pos = new Float32Array(N * 3);
    this.vel = new Float32Array(N * 3);
    this.col = new Float32Array(N * 3);
    this.base = new Float32Array(N * 3);
    this.life = new Float32Array(N);
    this.max = new Float32Array(N);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const sg = sprite.getContext('2d');
    const gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64);
    const mat = new THREE.PointsMaterial({ size: 1.7, map: new THREE.CanvasTexture(sprite), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
    this.points = new THREE.Points(g, mat);
    this.points.frustumCulled = false;
    this.points.userData.noExport = true;
    parent.add(this.points);
    this.next = 0;
    this.cursor = 0;
    this.rockets = [];
    this.timer = 3;
    this.onBang = null;
  }
  spawn(x, y, z, vx, vy, vz, c, life) {
    const i = this.cursor; this.cursor = (this.cursor + 1) % this.N;
    this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3); this.col.set(c, i * 3); this.base.set(c, i * 3);
    this.life[i] = life; this.max[i] = life;
  }
  launch() {
    const x = STAGE.x + (Math.random() - 0.5) * 70, z = -282 + Math.random() * 10;
    this.rockets.push({ x, y: 2, z, vy: 34 + Math.random() * 10, fuse: 1.4 + Math.random() * 0.7 });
  }
  burst(x, y, z) {
    const palettes = [[1, 0.35, 0.1], [1, 0.85, 0.3], [0.3, 0.6, 1], [1, 0.25, 0.6], [0.4, 1, 0.5], [1, 1, 1], [0.8, 0.4, 1]];
    const c1 = palettes[Math.floor(Math.random() * palettes.length)], c2 = palettes[Math.floor(Math.random() * palettes.length)];
    const n = 180, sp = 13 + Math.random() * 8, ring = Math.random() < 0.3;
    for (let k = 0; k < n; k++) {
      let dx, dy, dz;
      if (ring) { const a = (k / n) * Math.PI * 2; dx = Math.cos(a); dy = Math.sin(a) * 0.3; dz = Math.sin(a); }
      else { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u); dx = r * Math.cos(a); dy = u; dz = r * Math.sin(a); }
      const s = sp * (0.85 + Math.random() * 0.25);
      this.spawn(x, y, z, dx * s, dy * s, dz * s, k % 3 ? c1 : c2, 2.0 + Math.random() * 1.2);
    }
    if (this.onBang) this.onBang(x, y, z);
  }
  update(dt, level) {
    this.timer -= dt;
    if (this.timer <= 0) {
      this.launch();
      if (level > 0.6 && Math.random() < 0.5) this.launch();
      this.timer = level > 0.6 ? 0.5 + Math.random() * 0.9 : 7 + Math.random() * 7;
    }
    for (let r = this.rockets.length - 1; r >= 0; r--) {
      const k = this.rockets[r];
      k.y += k.vy * dt; k.vy -= 9 * dt; k.fuse -= dt;
      this.spawn(k.x + (Math.random() - 0.5) * 0.2, k.y, k.z, (Math.random() - 0.5) * 1.5, -2, (Math.random() - 0.5) * 1.5, [1, 0.7, 0.3], 0.5);
      if (k.fuse <= 0) { this.burst(k.x, k.y, k.z); this.rockets.splice(r, 1); }
    }
    const p = this.pos, v = this.vel, c = this.col;
    for (let i = 0; i < this.N; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const j = i * 3;
      v[j + 1] -= 4.2 * dt;
      const drag = Math.exp(-1.1 * dt);
      v[j] *= drag; v[j + 1] *= drag; v[j + 2] *= drag;
      p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt;
      if (this.life[i] <= 0) { p[j + 1] = -100; continue; }
      const f = Math.min(1, this.life[i] / this.max[i] * 1.6) * (0.7 + 0.3 * Math.random());
      const b = this.base;
      c[j] = b[j] * f; c[j + 1] = b[j + 1] * f * f; c[j + 2] = b[j + 2] * f * f;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}

// --- concert crowd ---
function concertCrowd(parent, R, quality, stageFront) {
  // jointed figures (legs, body, head, arms and hands as separate instanced parts)
  const n = quality === 'low' ? 70 : quality === 'medium' ? 120 : 180;
  const part = (geo, x, y, z, col) => {
    geo.translate(x, y, z);
    const c = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < c.length; i += 3) c.set(col, i);
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'color'].includes(k)) geo.deleteAttribute(k);
    return geo.index ? geo.toNonIndexed() : geo;
  };
  const merge = (list) => {
    let count = 0; for (const g of list) count += g.attributes.position.count;
    const out = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color']) {
      const arr = new Float32Array(count * 3); let o = 0;
      for (const g of list) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
      out.setAttribute(name, new THREE.BufferAttribute(arr, 3));
    }
    return out;
  };
  const trouser = [0.07, 0.08, 0.12], skin = [0.62, 0.42, 0.3], hair = [0.04, 0.035, 0.03], shoe = [0.05, 0.05, 0.05], W1 = [1, 1, 1];
  const limb = (r0, r1, len) => new THREE.CylinderGeometry(r0, r1, len, 7);
  // each part is built round its own joint
  const HIP = 0.86, NECK = 0.58, SHOULDER = 0.52, SH_X = 0.225, LEG_X = 0.09;  // joints (body space, metres)
  const torsoGeo = (() => {
    const pts = [[0.15, 0.82], [0.165, 0.95], [0.18, 1.12], [0.2, 1.3], [0.19, 1.37], [0.12, 1.42], [0.05, 1.44]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 12);
    g.scale(1, 1, 0.62);
    return merge([part(g, 0, -HIP, 0, W1)]);  // joint: the hips
  })();
  const legGeo = merge([
    part(limb(0.075, 0.06, 0.84), 0, -0.42, 0, trouser),
    part(new THREE.SphereGeometry(0.075, 8, 5).scale(0.9, 0.5, 1.6), 0, -0.82, 0.04, shoe),
  ]);  // joint: the hip
  const headGeo = (long) => merge([
    part(new THREE.SphereGeometry(0.105, 12, 10).scale(0.92, 1.12, 1), 0, 0.16, 0.01, skin),
    part(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 8), 0, 0.03, 0, skin),
    part(new THREE.SphereGeometry(0.112, 12, 6, 0, PI * 2, 0, PI * 0.52).scale(0.95, 1.1, 1.04), 0, 0.18, -0.006, hair),
    ...(long ? [part(new THREE.CylinderGeometry(0.1, 0.12, 0.34, 10, 1, true, PI * 0.3, PI * 1.4), 0, 0.06, -0.02, hair)] : []),
  ]);  // joint: the neck
  const armGeo = merge([part(limb(0.055, 0.045, 0.6), 0, -0.3, 0, W1)]);  // joint: the shoulder
  const handGeo = merge([part(new THREE.SphereGeometry(0.047, 6, 5), 0, -0.63, 0, skin)]);
  const mBase = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const mShirt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });

  const people = [];
  const shirts = [0xf2efe8, 0x7d1a22, 0x2f6fae, 0xe2b33c, 0x3a3d42, 0x4f7f52, 0xd9d4c8, 0xa33c2e, 0x1f2a44, 0xff7043, 0xffffff, 0xc2185b, 0x111111];
  const skinTones = [0xffd9c2, 0xf0c4a4, 0xe0ac88, 0xc68a64, 0xa86c4c];
  for (let i = 0; i < n; i++) {
    // more people close to the barrier
    let x, z;
    for (let tries = 0; tries < 20; tries++) {
      x = STAGE.x - 34 + R() * 68;
      z = stageFront + 6 + R() * 48;  // spread out, with room in front of the barrier
      if (Math.abs(x - STAGE.x) > 2.6 && !(Math.abs(x - STAGE.x - 13) < 4.5 && z > -209 && z < -201)) break;
    }
    // dance styles: 0 wave both arms, 1 clap, 2 fist pump, 3 groove, 4 film on a phone
    const rs = R();
    const style = rs < 0.24 ? 0 : rs < 0.46 ? 1 : rs < 0.64 ? 2 : rs < 0.92 ? 3 : 4;
    people.push({
      x, z, yaw: Math.atan2(STAGE.x - x, stageFront - z) + (R() - 0.5) * 0.6, s: 0.9 + R() * 0.16,
      ph: R() * 2, off: (R() - 0.5) * 0.18, energy: 0.7 + R() * 0.6, style, jump: R(),
      long: R() < 0.38, c: new THREE.Color(shirts[Math.floor(R() * shirts.length)]),
      tone: new THREE.Color(skinTones[Math.floor(R() * skinTones.length)]).multiplyScalar(1.45),
    });
  }
  const long = people.filter((p) => p.long), short = people.filter((p) => !p.long);
  const parts = [];
  const mk = (geo, mat, count) => {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
    m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.userData.noExport = true;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    parent.add(m);
    parts.push(m);
    return m;
  };
  const meshTorso = mk(torsoGeo, mShirt, n);
  const meshLegL = mk(legGeo, mBase, n), meshLegR = mk(legGeo, mBase, n);
  const meshHeadS = mk(headGeo(false), mBase, short.length), meshHeadL = mk(headGeo(true), mBase, long.length);
  const meshArmL = mk(armGeo, mShirt, n), meshArmR = mk(armGeo, mShirt, n);
  const meshHandL = mk(handGeo, mBase, n), meshHandR = mk(handGeo, mBase, n);
  const all = [meshTorso, meshLegL, meshLegR, meshHeadS, meshHeadL, meshArmL, meshArmR, meshHandL, meshHandR];
  people.forEach((p, i) => {
    for (const m of [meshTorso, meshArmL, meshArmR]) m.setColorAt(i, p.c);
    for (const m of [meshHandL, meshHandR]) m.setColorAt(i, p.tone);
    for (const m of [meshLegL, meshLegR]) m.setColorAt(i, WHITE);
  });
  short.forEach((p, i) => meshHeadS.setColorAt(i, p.tone));
  long.forEach((p, i) => meshHeadL.setColorAt(i, p.tone));
  for (const m of all) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  const obstacles = people.map((p) => ({ x: p.x, z: p.z, r: 0.28 }));
  const base = new THREE.Matrix4(), torsoM = new THREE.Matrix4(), out = new THREE.Matrix4(), loc = new THREE.Matrix4();
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  // a joint's transform
  const joint = (parentM, jx, jy, jz, rx, ry, rz) => {
    e.set(rx, ry, rz, 'XYZ');
    loc.makeRotationFromEuler(e).setPosition(jx, jy, jz);
    return out.multiplyMatrices(parentM, loc);
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  const BPS = 116 / 60;  // the concert's tempo, beats per second
  function place(level, t) {
    const live = Math.min(1, Math.max(0, (level - 0.3) / 0.6));  // 0 warm-up .. 1 concert
    let ishort = 0, ilong = 0;
    people.forEach((p, i) => {
      const b = t * BPS + p.off;  // this fan's beat (a little ahead or behind)
      const en = p.energy * (0.35 + 0.65 * live);
      const beatUp = Math.abs(Math.sin(PI * b));  // 0 on the beat, 1 between
      // the whole body
      let y = beatUp * 0.05 * en;
      const jumper = p.jump < 0.3 && live > 0.5;
      if (jumper) y = Math.max(0, Math.sin(PI * b * 0.5 + p.ph)) * 0.32 * live;
      const sway = Math.sin(PI * b * 0.5 + p.ph) * 0.07 * en;
      const twist = Math.sin(PI * b * 0.25 + p.ph) * 0.18 * en;
      q.setFromAxisAngle(up, p.yaw + twist);
      base.compose(ps.set(p.x, y, p.z), q, sc.set(p.s, p.s, p.s));
      // legs: stepping from foot to foot, both tucked a little when jumping
      const step = jumper ? 0 : Math.sin(PI * b + p.ph) * 0.2 * en;
      const tuck = jumper ? -0.25 * Math.max(0, Math.sin(PI * b * 0.5 + p.ph)) : 0;
      meshLegL.setMatrixAt(i, joint(base, -LEG_X, HIP, 0, step + tuck, 0, 0.03));
      meshLegR.setMatrixAt(i, joint(base, LEG_X, HIP, 0, -step + tuck, 0, -0.03));
      // body leaning with the sway, head nodding on the beat
      torsoM.copy(joint(base, 0, HIP, 0, 0.05 + beatUp * 0.04 * en, 0, sway));
      meshTorso.setMatrixAt(i, torsoM);
      const head = joint(torsoM, 0, NECK, 0, -0.05 + Math.sin(2 * PI * b) * 0.1 * en, Math.sin(PI * b * 0.25 + p.ph * 2) * 0.25, -sway * 0.6);
      if (p.long) meshHeadL.setMatrixAt(ilong++, head); else meshHeadS.setMatrixAt(ishort++, head);
      // arms: [x (forward/back), z (out to the side)] for the left and right arm; at rest they hang
      const swing = Math.sin(PI * b + p.ph) * 0.12;
      let L = [swing, -0.12], Rr = [-swing, 0.12], k = live;
      if (p.style === 0) {  // both arms up, waving side to side
        const w = Math.sin(PI * b * 0.5 + p.ph) * 0.35;
        L = [-0.2, -(2.55 + w)]; Rr = [-0.2, 2.55 - w];
      } else if (p.style === 1) {  // clapping in front, on every beat
        const c = 0.5 + 0.5 * Math.cos(2 * PI * b);
        L = [-1.25, 0.12 + 0.3 * c]; Rr = [-1.25, -(0.12 + 0.3 * c)];
        k = Math.max(k, 0.55);  // people clap during the warm-up too
      } else if (p.style === 2) {  // fist pumping on the beat
        const pump = Math.max(0, Math.sin(2 * PI * b));
        Rr = [-(2.2 + 0.55 * pump), 0.3]; L = [swing * 1.5, -0.18];
      } else if (p.style === 3) {  // grooving: arms swinging, elbows out
        L = [Math.sin(PI * b + p.ph) * 0.55, -0.32]; Rr = [-Math.sin(PI * b + p.ph) * 0.55, 0.32];
        k = Math.max(k, 0.45);
      } else {  // filming the stage on a phone
        Rr = [-1.9 + Math.sin(t * 0.7 + p.ph) * 0.05, 0.12]; L = [0.05, -0.1];
        k = Math.max(k, 0.8);
      }
      const ax = lerp(swing, L[0], k), az = lerp(-0.12, L[1], k), bx = lerp(-swing, Rr[0], k), bz = lerp(0.12, Rr[1], k);
      const armL = joint(torsoM, -SH_X, SHOULDER, 0, ax, 0, az);
      meshArmL.setMatrixAt(i, armL); meshHandL.setMatrixAt(i, armL);
      const armR = joint(torsoM, SH_X, SHOULDER, 0, bx, 0, bz);
      meshArmR.setMatrixAt(i, armR); meshHandR.setMatrixAt(i, armR);
    });
    for (const m of all) m.instanceMatrix.needsUpdate = true;
  }
  place(0, 0);
  let clock = 0;
  return {
    obstacles, people,
    // view: how far from the player things are drawn; the crowd is hidden (and not moved) beyond it
    update(t, level, camPos, view = 180) {
      clock += 1;
      const far = camPos && Math.hypot(camPos.x - STAGE.x, camPos.z + 215) > view + 25;
      for (const m of parts) m.visible = !far;
      if (!far && clock % 2 === 0) place(level, t);
    },
  };
}
const WHITE = new THREE.Color(1, 1, 1);
