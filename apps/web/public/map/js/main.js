// Damru '26 Fest Ride
import * as THREE from 'three';
import { makePost } from './post.js';
import { GraphicsBudget, QUALITY_SCALES, renderScale } from './graphics-budget.js';
import { contactShadows } from './contact-shadows.js';
import { buildGrass } from './grass.js';
import { Missions } from './missions.js';
import { manager, setAnisotropy, setTextureLimit, shrinkScene } from './assets.js';
import { makeMaterials } from './materials.js';
import { buildWorld, addCarMaterials } from './world.js';
import { buildTrees, wind } from './trees.js';
import { loadPeople, applySeat, applyJump, applyEmote } from './characters.js';
import { Multiplayer, online, clean } from './multiplayer.js';
import { Bubble, RemotePlayer, MODE, EMOTES, TEAM_COLOUR, seatsOf } from './net/remote.js';
import { VEHICLES, CAMEL, makeVehicle, spawnOf } from './vehicles.js';
import { loadPrivacy, savePrivacy, clearDeviceData, playersPanel, privacyPanel } from './social.js';
import { Match } from './football.js';
import { Camel, pushOut } from './camel.js';
import { Input } from './input.js';
import { Hud } from './hud.js';
import { Panels } from './panels.js';
import { Nearby, VIEW, PEOPLE } from './nearby.js';
import { GameAudio } from './audio.js';
import { Crowd } from './npc.js';
import { Physics } from './physics.js';
import { skyDome, Weather } from './sky.js';
import { SPAWN, PLACES, DHOL, STAGE, MIDDLE_GROUND } from './layout.js';
import { clamp, damp, dampAngle, isTouch, gpuName } from './util.js';

const $ = (id) => document.getElementById(id);
const skyText = { set textContent(t) { const e = $('sky'); if (e && e.textContent !== t) e.textContent = t; } };
const params = new URLSearchParams(location.search);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
};

// --- quality ---
// "Auto" picks from the kind of device and its graphics chip
const requestedQuality = params.get('q') || store.get('rcr-quality');
const qualityChoice = ['ultra', 'high', 'medium', 'low'].includes(requestedQuality) ? requestedQuality : 'auto';
const graphics = qualityChoice === 'auto' ? new GraphicsBudget() : null;
const touch = isTouch();
const GPU = (gpuName() || '').toLowerCase();
function pickQuality(choice) {
  if (choice !== 'auto') return choice;
  const mem = navigator.deviceMemory;  // not reported by Safari or Firefox
  if (/swiftshader|llvmpipe|softpipe|software|basic render/.test(GPU)) return 'low';
  if (touch) {
    if (/mali-[t4]|mali-g[35]\d\b|powervr|adreno[^0-9]*[1-5]\d\d\b/.test(GPU)) return 'low';  // older phone chips
    if (/adreno[^0-9]*(7[3-9]\d|[89]\d\d)\b|immortalis|xclipse 9/.test(GPU) && mem >= 8) return 'medium';  // flagship Android
    return Math.min(screen.width, screen.height) >= 700 && (mem === undefined || mem >= 6) ? 'medium' : 'low';  // tablets
  }
  if (/intel.*\b(hd|uhd) graphics|intel\(r\) (hd|uhd)\b|intel.*\bgma\b/.test(GPU) || (mem !== undefined && mem <= 4)) return 'medium';
  if (!GPU || /^(webgl|webkit webgl)$/.test(GPU)) return 'medium';
  return 'high';
}
const PICKED = pickQuality(qualityChoice);
const ULTRA = PICKED === 'ultra';
const Q = ULTRA ? 'high' : PICKED;  // everything else in the game knows low, medium and high
const VIEW_M = ULTRA ? VIEW.ultra : VIEW[Q], PEOPLE_M = ULTRA ? PEOPLE.ultra : PEOPLE[Q];
$('quality').value = qualityChoice;
if (touch) {
  document.querySelector('.intro-controls').innerHTML =
    '<div><b>Move</b> left stick · <b>Look</b> drag the screen</div>' +
    '<div><b>Get on / off</b> the E button · <b>Run</b> the Run button · <b>Jump</b> the Jump button</div>' +
    '<div><b>Map</b> top-right · turn your phone sideways for a wider view</div>';
}
$('quality').addEventListener('change', (e) => {
  store.set('rcr-quality', e.target.value);
  if (params.has('q')) {
    const url = new URL(location.href);
    url.searchParams.delete('q');
    location.replace(url.href);
  } else location.reload();
});

// --- renderer, sky, light ---
const canvas = $('view');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: Q !== 'low', powerPreference: 'high-performance' });
} catch (e) {
  $('loadtext').textContent = "This browser can't show 3D graphics (WebGL 2 is off or missing). Try an up-to-date Chrome, Safari, Edge or Firefox.";
  $('startbtn').textContent = 'Not supported';
  throw e;
}
const floatTargets = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
const maxRatio = ULTRA ? 1.75 : Q === 'high' ? 1.5 : Q === 'medium' ? 1.25 : 1;
const pixelBudget = ULTRA ? 5_000_000 : Q === 'high' ? 3_000_000 : Q === 'medium' ? 1_800_000 : 1_100_000;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = Q !== 'low';
renderer.shadowMap.type = Q === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
setAnisotropy(Math.min(renderer.capabilities.getMaxAnisotropy(), Q === 'high' ? 8 : 4));
// phones have little graphics memory
if (Q === 'low') setTextureLimit(512);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 2600);
// night: a deep blue sky with stars and a bright moon high in the south-east
const fogColour = new THREE.Color().setRGB(0.1, 0.105, 0.17);
scene.fog = new THREE.Fog(fogColour, VIEW_M * 0.45, VIEW_M * 0.98);
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 40), THREE.MathUtils.degToRad(35));  // the moon
const sky = skyDome(2200, sunDir);
scene.add(sky);
// what glass, cars, metal and wet-looking stone reflect
const env = floatTargets
  ? { pm: new THREE.PMREMGenerator(renderer), scene: new THREE.Scene(), sky: skyDome(100, sunDir), target: null, dusk: -1, cloud: -1, timer: 0 }
  : null;
if (env) {
  env.scene.add(env.sky);
  const g = new THREE.Mesh(new THREE.CircleGeometry(90, 24), new THREE.MeshBasicMaterial({ color: 0x2a2a30 }));
  g.rotation.x = -Math.PI / 2; g.position.y = -2;
  env.scene.add(g);
  scene.environmentIntensity = 0.6;
}
function takeEnvironment(dusk, cloud, time = 0) {
  const u = env.sky.material.uniforms;
  u.uDusk.value = dusk; u.uCloud.value = cloud; u.uTime.value = time;
  const target = env.pm.fromScene(env.scene, 0.02, 0.1, 400);
  scene.environment = target.texture;
  if (env.target) env.target.dispose();
  Object.assign(env, { target, dusk, cloud });
}
if (env) takeEnvironment(0.35, 0.25);
// cool sky light from above, a little warm bounce from the lamps below, and the moon for shadows
const hemi = new THREE.HemisphereLight(0x9fb4e6, 0x4a3e30, 1.45);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xc4d4ff, 0.95);
sun.castShadow = Q !== 'low';
const SH = ULTRA ? 90 : Q === 'high' ? 70 : 50;
sun.shadow.mapSize.setScalar(ULTRA ? 4096 : 2048);
renderer.shadowMap.autoUpdate = false;
Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 420 });
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
// late evening turning to night and back, and the weather
const weather = new Weather({ scene, sky, hemi, moon: sun, fog: scene.fog, view: VIEW_M, quality: Q });
// the shadow camera's own axes (it looks down the moonlight)
const fromLight = new THREE.Matrix4().lookAt(sunDir, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
const toLight = fromLight.clone().invert();
const lightSpace = new THREE.Vector3();

// after the scene is drawn
const post = floatTargets ? makePost(renderer, scene, camera, { quality: Q, ultra: ULTRA }) : null;
let composer = post ? post.composer : null;

function resize() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
  const preferred = Math.min(devicePixelRatio || 1, maxRatio);
  const ratio = renderScale(w, h, preferred, pixelBudget, QUALITY_SCALES[graphics?.level ?? 0]);
  renderer.setDrawingBufferSize(w, h, ratio);
  if (composer) {
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
  }
  camera.aspect = w / h;
  camera.fov = w < h ? 72 : 60;
  camera.updateProjectionMatrix();
}
function resizeView() {
  resize();
  if (G.ready && !G.started) drawWorld();
}
addEventListener('resize', resizeView);
// Phone viewports can settle after the orientation event.
addEventListener('orientationchange', () => { setTimeout(resizeView, 250); setTimeout(resizeView, 700); });
resize();

// --- loading ---
const loadFill = $('loadfill'), loadText = $('loadtext'), startBtn = $('startbtn');
let fileProgress = 0, stepProgress = 0;
const showProgress = () => { loadFill.style.width = `${Math.round((fileProgress * 0.7 + stepProgress * 0.3) * 100)}%`; };
manager.onProgress = (url, done, total) => { fileProgress = done / total; showProgress(); };
const step = (text, p) => { loadText.textContent = text; stepProgress = p; showProgress(); return new Promise((r) => setTimeout(r, 30)); };

const audio = new GameAudio();
const G = { mode: 'foot', pending: null, started: false, time: 0, playTime: 0, team: 0, emote: null, ride: null, mp: null, look: 0, privacy: loadPrivacy() };

// night: brighter lamp heads and windows, and soft pools of lamplight on the ground under every
function nightLights(M, world) {
  if (M.lampGlow) M.lampGlow.emissiveIntensity = 3.4;
  if (M.winLit) M.winLit.emissiveIntensity = 1.8;
  if (M.downlight) M.downlight.emissiveIntensity = 3.4;
  const spots = world.lampSpots || [];
  if (!spots.length) return;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    // on High the nearest lamps give real light as well (lampLights below), so the pools are fainter
    map: tex, color: new THREE.Color().setRGB(0.4, 0.26, 0.12).multiplyScalar(Q === 'high' ? 0.7 : 1), transparent: true, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  const pools = new THREE.InstancedMesh(new THREE.CircleGeometry(0.5, 32).rotateX(-Math.PI / 2), mat, spots.length);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  spots.forEach((sp, i) => { m4.makeScale(sp.r * 2, 1, sp.r * 2); m4.setPosition(sp.x, 0.13, sp.z); pools.setMatrixAt(i, m4); pools.setColorAt(i, col.setScalar(sp.k)); });
  pools.frustumCulled = false;
  pools.renderOrder = 2;
  scene.add(pools);
}

// real light from the lamps nearest the player
function lampLights(spots, count) {
  if (!count || !spots.length) return null;
  const lights = [];
  for (let i = 0; i < count; i++) {
    const l = new THREE.PointLight(0xffc68a, 0, 30, 2);
    l.userData = { spot: null, level: 0, peak: 0 };
    scene.add(l);
    lights.push(l);
  }
  let timer = 0, wanted = [];
  return (dt, pos) => {
    if ((timer -= dt) <= 0) {
      timer = 0.3;
      wanted = spots.map((sp) => ({ sp, d: Math.hypot(sp.x - pos.x, sp.z - pos.z) })).sort((a, b) => a.d - b.d).slice(0, count).map((o) => o.sp);
    }
    const used = new Set();
    for (const l of lights) if (l.userData.spot && wanted.includes(l.userData.spot)) used.add(l.userData.spot);
    for (const l of lights) {
      const u = l.userData;
      let keep = u.spot && wanted.includes(u.spot);
      if (!keep && u.level < 0.02) {
        const next = wanted.find((sp) => !used.has(sp));
        u.spot = next || null;
        if (next) {
          used.add(next);
          keep = true;
          l.position.set(next.x, clamp(next.r, 3, 13) * 0.92, next.z);  // a lamp lights about as far as it is tall
          l.distance = Math.max(18, next.r * 3.2);
          u.peak = 17 * next.r * next.k;
        }
      }
      u.level = damp(u.level, keep ? 1 : 0, 5, dt);
      l.intensity = u.peak * u.level;
    }
  };
}

async function load() {
  await step('Laying out the campus…', 0.1);
  const M = makeMaterials(Q);
  addCarMaterials(M);
  const world = buildWorld(scene, M, Q);
  G.world = world;
  nightLights(M, world);
  G.lampLights = lampLights(world.lampSpots || [], ULTRA ? 8 : Q === 'high' ? 4 : 0);
  G.C = world.C;
  // drop any tree that landed inside a building or on a wall
  const free = (t) => G.C.heightAt(t.x, t.z) === 0;
  world.trees = world.trees.filter((t) => t.planter || free(t));  // trees in planters stand on their planter
  world.palms = world.palms.filter((p) => p.base || free(p));

  await step('Growing the trees…', 0.35);
  const trees = buildTrees(scene, world.trees, world.palms, Q);
  for (const c of trees.colliders) G.C.circle(c.x, c.z, c.r);
  // draw only what is near the player
  G.grass = buildGrass(scene, world, { quality: Q, ultra: ULTRA });
  G.nearby = new Nearby(VIEW_M);
  G.nearby.add(world.group, (o) => o.name === 'fest');
  G.nearby.add(trees.group);
  world.fest.view = VIEW_M;
  for (const p of world.palms) if (!p.base) G.C.circle(p.x, p.z, 0.25);

  await step('Bringing in the people and the camel…', 0.55);
  const [people, camel] = await Promise.all([loadPeople(), Camel.load()]);
  G.people = people;
  G.player = people.man(0);
  scene.add(G.player.object);
  G.player.object.position.set(SPAWN.player[0], 0, SPAWN.player[1]);
  G.heading = SPAWN.player[2];
  G.player.object.rotation.y = G.heading;
  G.speed = 0;
  G.jumpY = 0; G.jumpV = 0;

  G.camel = camel;
  camel.pos.set(SPAWN.camel[0], 0, SPAWN.camel[1]);
  camel.heading = SPAWN.camel[2];
  scene.add(camel.object);

  // every vehicle, in the order of VEHICLES (the same on every screen)
  G.vehicles = VEHICLES.map((v, i) => {
    if (i === CAMEL) return camel;
    const k = makeVehicle(i), sp = spawnOf(i);
    k.pos.set(sp[0], 0, sp[1]);
    k.heading = sp[2];
    k.object.rotation.y = k.heading;
    scene.add(k.object);
    return k;
  });
  G.vehicleBefore = G.vehicles.map(() => ({ x: 0, z: 0, heading: 0 }));
  G.vi = 1;
  Object.defineProperty(G, 'cart', { get: () => G.vehicles[G.vi] });

  await step('Students arriving…', 0.75);
  G.crowd = new Crowd(scene, people, Q);
  // things to knock about
  G.physics = new Physics(scene, G.C);
  for (const [x, z] of [[6, -256], [1, -249], [11, -263], [4, -238]]) G.physics.add('football', x, z);
  [[-100, -204], [-58, -206], [-86, -192], [-71, -226], [-63, -114], [-52, -138]].forEach(([x, z], i) => G.physics.add('beach', x, z, i));
  for (let k = 0; k < 9; k++) G.physics.add('cone', -32 + (k % 2 ? 1.3 : -1.3), -46 - k * 5);
  G.crowd.view = PEOPLE_M;
  if (Q === 'low') G.contactShadows = contactShadows(scene, G.vehicles, G.physics.bodies);
  G.physics.onKick = (b) => { if (G.mp) G.mp.kicked(b); };
  // the team football match
  G.match = new Match(scene);
  G.match.onGoal = (winner) => {
    audio.chime();
    if (winner) for (let i = 0; i < 6; i++) setTimeout(() => { const c = G.match.centre; G.fest.fireworks.burst(c.x + (Math.random() - 0.5) * 30, c.y + Math.random() * 8, c.z + (Math.random() - 0.5) * 30); }, i * 450);
  };
  // my team ring and my chat bubble
  G.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
  G.ring.visible = false;
  scene.add(G.ring);
  G.bubble = new Bubble();
  scene.add(G.bubble.sprite);
  G.hud = new Hud(world.map);
  G.input = new Input(canvas);
  G.fest = world.fest;
  G.missions = new Missions(scene, G.hud, world.fest, audio);
  G.panels = new Panels();
  G.hud.moreHint = touch ? '(Tap E for more.)' : '(Press E for more.)';
  // everyone the player and the vehicles bump into
  G.obstacles = G.crowd.obstacles.concat(world.fest.crowd.obstacles);
  world.fest.fireworks.onBang = (x, y, z) => { const p = playerPos(); audio.bang(Math.hypot(x - p.x, y, z - p.z)); };
  // on High the picture is drawn with 4x anti-aliasing
  if (Q === 'high') {
    scene.traverse((o) => {
      for (const m of o.material ? [].concat(o.material) : []) if (m.alphaTest > 0 && !m.transparent && !m.alphaToCoverage) { m.alphaToCoverage = true; m.needsUpdate = true; }
    });
  }
  await audio.loading;
}

// Prepare one frame around the gate. Distant campus sectors upload on demand.
function warmUp() {
  const pos = playerPos();
  const atGate = new THREE.Vector3(pos.x, HEIGHT.foot, pos.z);
  updateCamera(1, atGate, G.heading, false);
  G.nearby.update(0, pos, true);
  G.grass?.update(0, pos, true);
  G.contactShadows?.(pos, true, 0);
  placeMoon(pos);
  renderer.shadowMap.needsUpdate = renderer.shadowMap.enabled;
  drawWorld();
}

function whenFilesDone() {
  return new Promise((resolve) => {
    const check = () => (fileProgress >= 1 || !manager.itemsTotal ? resolve() : setTimeout(check, 100));
    manager.onLoad = resolve;
    check();
  });
}
// three's LoadingManager does not expose totals
const _start = manager.itemStart.bind(manager), _end = manager.itemEnd.bind(manager);
manager.itemsTotal = 0;
manager.itemStart = (u) => { manager.itemsTotal++; _start(u); };
manager.itemEnd = (u) => { _end(u); };

load().then(whenFilesDone).then(() => {
  loadText.textContent = 'Getting the campus ready…';
  return new Promise((r) => setTimeout(r, 30));
}).then(() => {
  if (Q === 'low') shrinkScene(scene);  // the trees' bark and leaves too
  warmUp();
  G.ready = true;
  stepProgress = 1; fileProgress = 1; showProgress();
  loadText.textContent = "Ready. The fest is on.";
  setupPlayers();
  startBtn.disabled = false;
  startBtn.textContent = 'Start';
  if (params.has('auto')) start();
}).catch((e) => {
  console.error(e);
  loadText.textContent = 'Something went wrong while loading: ' + (e && e.message ? e.message : e);
});

startBtn.addEventListener('click', start);

// --- multiplayer: name, look, room ---
const LOOKS = 13;  // 8 men (0-7) and 5 women (8-12), each woman with her own

// the start screen's choices
function setupPlayers() {
  if (!online()) return;
  $('mpsetup').hidden = false;
  $('pname').value = store.get('rcr-name') || '';
  G.look = clamp(parseInt(store.get('rcr-look') || '0', 10) || 0, 0, LOOKS - 1);
  // a picture of every student, drawn once with a small renderer of its own
  const box = $('looks');
  let shots = [];
  try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(120, 150, false);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xfff2e0, 0x404050, 2.2));
    const key = new THREE.DirectionalLight(0xffe2c0, 2.4); key.position.set(1.5, 2.5, 3); sc.add(key);
    const cm = new THREE.PerspectiveCamera(30, 120 / 150, 0.1, 20);
    cm.position.set(0, 1.45, 2.6); cm.lookAt(0, 1.2, 0);
    for (let i = 0; i < LOOKS; i++) {
      const p = i >= 8 ? G.people.woman(i - 8) : G.people.man(i);
      p.object.rotation.y = 0.35;
      p.update(0.4);
      sc.add(p.object);
      r.render(sc, cm);
      shots.push(r.domElement.toDataURL('image/png'));
      sc.remove(p.object);
    }
    r.dispose(); r.forceContextLoss();
  } catch (e) { shots = []; }
  box.innerHTML = '';
  for (let i = 0; i < LOOKS; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Student ${i + 1}`);
    if (shots[i]) b.style.backgroundImage = `url(${shots[i]})`;
    b.classList.toggle('on', i === G.look);
    b.addEventListener('click', () => { G.look = i; for (const c of box.children) c.classList.toggle('on', c === b); });
    box.appendChild(b);
  }
}

// dresses the player as one of the 12 students
function setLook(look) {
  if (look === G.lookBuilt) return;
  const old = G.player, o = old.object;
  const p = look >= 8 ? G.people.woman(look - 8) : G.people.man(look);
  p.object.position.copy(o.position);
  p.object.rotation.copy(o.rotation);
  o.parent.add(p.object);
  o.removeFromParent();
  G.player = p;
  G.lookBuilt = look;
  G.shirts = shirtsOf(p, look);
  G.paintedTeam = -1;
}
// the shirt materials (a team's colour goes on them)
function shirtsOf(p, look) {
  const out = [];
  if (p.clothes) return p.clothes.map((m) => ({ m, c: m.color.clone(), all: true }));  // a woman: her clothes take a tint
  p.object.traverse((o) => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    if (o.material.name === 'Wolf3D_Outfit_Top') out.push({ m: o.material, c: o.material.color.clone(), all: false });
  });
  return out;
}
function paintTeam() {
  if (G.paintedTeam === G.team || !G.shirts) return;
  G.paintedTeam = G.team;
  const col = TEAM_COLOUR[G.team];
  for (const s of G.shirts) {
    if (!col) s.m.color.copy(s.c);
    else if (s.all) s.m.color.copy(s.c).lerp(new THREE.Color(col), 0.45);
    else s.m.color.setHex(col);
  }
  if (col) G.ring.material.color.setHex(col);
}

async function start() {
  if (G.started || G.joining) return;
  let want = null;
  if (online()) {
    const typed = clean($('pname').value).slice(0, 16);
    if (typed) store.set('rcr-name', typed);
    store.set('rcr-look', String(G.look));
    const name = typed || 'Student ' + (100 + Math.floor(Math.random() * 900));
    want = { name, look: G.look };
  }
  setLook(G.look || 0);
  G.shirts = G.shirts || shirtsOf(G.player, 0);
  if (want) {
    G.joining = true;
    startBtn.disabled = true;
    startBtn.textContent = 'Joining…';
    G.mp = new Multiplayer({
      scene, people: G.people, audio, camera, physics: G.physics, match: G.match,
      getState: netState,
      getRide: () => G.ride,
      getTime: () => G.time, setTime: (t) => { G.time = t; },
      vehicles: () => G.vehicles,
      myDrive: () => (G.mode === 'camel' || G.pending === 'camel' ? { i: CAMEL, since: G.vehSince } : G.mode === 'cart' ? { i: G.vi, since: G.vehSince } : null),
      onBumped: (i, name) => {
        // someone else took this vehicle a moment before me
        if (i === CAMEL) {
          if (G.mode === 'camel') dismountCamel();
          else if (G.pending === 'camel') { G.pending = null; G.camel.kneelTarget = 0; }
        } else if (G.mode === 'cart') leaveCart();
        G.hud.toast(`${name} got to ${VEHICLES[i].name} first`, 3);
      },
      getPos: () => playerPos(),
      onChat: () => audio.beep(1320),
      onPhoto: (r) => { if (r.headPos && G.mode === 'foot' && G.speed < 0.5 && r.headPos.distanceTo(G.player.object.position) < 15) G.emote = { kind: 'cheer', t: 0, until: 3.5 }; },
      onCount: (n) => { $('pcount').textContent = String(n); if (G.panels.kind === 'players') G.panels.redraw(); },
      onJoin: (name) => { if (G.started) G.hud.toast(`${name} joined the campus`, 3); },
      onLeave: (name) => { if (G.started) G.hud.toast(`${name} left`, 2.5); },
      onHorn: (r) => { const p = playerPos(); audio.horn(Math.hypot(r.s[1] - p.x, r.s[3] - p.z)); },
      onBlockedBy: (id) => { if (G.ride && G.mp.drivers[G.ride.i] === id) leaveRide(); },
      privacy: G.privacy,
    });
    G.mp.voice.ptt = G.privacy.ptt;
    try {
      await Promise.race([G.mp.connect(want), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 15000))]);
      // a little apart from everyone else at the gate
      const o = G.player.object;
      o.position.x += (Math.random() - 0.5) * 4; o.position.z += (Math.random() - 0.5) * 3;
    } catch (e) {
      console.warn('multiplayer', e);
      if (G.mp) G.mp.leave();
      G.mp = null;
      $('btnroom').classList.add('offline');
    }
    G.joining = false;
  }
  for (const el of document.querySelectorAll('#topbtns .mp')) el.hidden = !G.mp;
  G.started = true;
  G.hud.toast(touch ? 'Drag to look · stick to move · Jump to jump · E to ride' : 'WASD to move · Space to jump · drag to look · E to ride', 5);
  if (touch) setTimeout(() => { if (innerHeight > innerWidth) G.hud.toast('Turn your phone sideways for a wider view', 4); }, 5600);
  G.hud.banner("DAMRU '26", 'The fest is on', 'Pick up your wristband at the desk inside Gate 2, then follow the orange beacon. The camel, two e-carts and four go-karts are just ahead of you, and two F1 cars wait on the road along the south wall: one of each for everyone on the campus.', 9);
  if (G.mp) {
    const n = G.mp.count - 1;
    setTimeout(() => G.hud.toast(n ? `You're on the campus with ${n} other player${n > 1 ? 's' : ''}` : 'You\'re the first one here. Your friends can join with the same link.', 4), 5400);
  } else if (online()) setTimeout(() => G.hud.toast('Could not reach the other players. Playing on your own.', 4), 5400);
  $('intro').hidden = true;
  $('hud').hidden = false;
  if (touch) showTouch();
  // Android phones
  if (touch && Math.min(screen.width, screen.height) < 700) goFull(true);
  audio.start().catch(() => {});
  canvas.focus();
  if (!TEST) requestAnimationFrame(frame);
}

// what the others need to draw me
function netState(now) {
  const o = G.player.object, r = (v) => Math.round(v * 100) / 100;
  const foot = G.mode === 'foot';
  const at = foot ? o.position : playerPos();
  const mode = foot ? (G.pending === 'camel' ? MODE.kneel : MODE.foot) : MODE[G.mode];
  const e = G.emote, ride = G.ride;
  // the vehicle I drive (or the camel while it kneels for me)
  const vi = G.mode === 'camel' || G.pending === 'camel' ? CAMEL : G.mode === 'cart' ? G.vi : -1, v = vi >= 0 ? G.vehicles[vi] : null;
  return [Math.round(now), r(at.x), foot ? r(G.jumpY) : 0, r(at.z), r(foot ? G.heading : playerHeading()), foot ? r(G.speed) : 0, mode,
    e ? EMOTES.indexOf(e.kind) : 0, e ? r(e.t) : 0, G.team | 0,
    vi, v ? r(v.pos.x) : 0, v ? r(v.pos.z) : 0, v ? r(v.heading) : 0, v ? r(v.speed) : 0, v ? r(vi === CAMEL ? v.kneel : v.steer) : 0,
    ride ? ride.i : -1, ride ? ride.seat : 0, r(G.mp ? G.mp.voice.level : 0),
    G.privacy.onMap ? 0 : 1, r(G.vehSince || 0)];  // see S in net/remote.js for what each number is
}

// --- chat, emotes, voice, photos ---
const chatbox = $('chatbox'), chatin = $('chatin');
function openChat() {
  if (!G.mp || !G.started) return;
  chatbox.hidden = false;
  chatin.value = '';
  setTimeout(() => chatin.focus(), 0);
}
function closeChat() { chatbox.hidden = true; chatin.blur(); canvas.focus(); }
chatbox.addEventListener('submit', (e) => {
  e.preventDefault();
  const out = G.mp ? G.mp.say(chatin.value) : { text: '' };
  if (out.text) G.bubble.say(out.text);
  if (out.hid) G.hud.toast('Phone numbers, e-mails and links are hidden in chat to keep you safe', 4);
  closeChat();
});
chatin.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); closeChat(); } e.stopPropagation(); });
addEventListener('keydown', (e) => {
  if (!G.started || e.target === chatin || e.target.tagName === 'INPUT') return;
  if (e.code === 'KeyT' && G.mp && !G.photo) { e.preventDefault(); openChat(); }
});
$('btnchat').addEventListener('click', () => (chatbox.hidden ? openChat() : closeChat()));
$('btnemote').addEventListener('click', () => { $('emotes').hidden = !$('emotes').hidden; });
for (const b of document.querySelectorAll('#emotes button')) b.addEventListener('click', () => { emote(EMOTES[+b.dataset.e]); $('emotes').hidden = true; });
function emote(kind) {
  if (G.mode !== 'foot' || G.pending || !kind) return;
  if (G.emote && G.emote.kind === kind) { G.emote = null; return; }
  G.emote = { kind, t: 0, until: kind === 'dance' ? 1e9 : 3.5 };
}
async function toggleVoice() {
  if (!G.mp) return;
  const btn = $('btnvoice');
  try {
    const on = await G.mp.toggleVoice();
    btn.classList.toggle('on', on);
    btn.classList.remove('blocked');
  } catch (e) { btn.classList.add('blocked'); btn.classList.remove('on'); }
}
$('btnvoice').addEventListener('click', () => {
  if (G.privacy.ptt && G.mp && G.mp.voice.on) return;  // push to talk: hold the button to talk
  if (G.mp && G.mp.privacy && !G.privacy.direct) { G.hud.toast('Voice chat needs the Direct connection (Privacy & safety)', 4); return; }
  toggleVoice().then(() => { if (G.mp && G.mp.voice.on) G.hud.toast(G.privacy.ptt ? 'Voice chat on · hold V or the microphone to talk' : 'Voice chat on · players within about 35 m hear you', 3.5); });
});
for (const ev of ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) {
  $('btnvoice').addEventListener(ev, () => { G.micHeld = ev === 'pointerdown' && G.privacy.ptt; });
}
function copyLink() {
  const url = new URL(location.origin + location.pathname);
  navigator.clipboard?.writeText(url.href).then(() => G.hud.toast('Link copied. Send it to your friends!', 3)).catch(() => G.hud.toast(url.href, 5));
}
$('btnroom').addEventListener('click', () => { if (G.mp) openPlayers(); });
$('btnprivacy').addEventListener('click', () => openPrivacy());

// --- players, privacy & safety ---
function openPlayers() {
  if (!G.mp) return;
  G.panels.openCustom('players', () => playersPanel({ name: G.mp.realName, hidden: !G.privacy.showName }, G.mp.list()), (a, el) => {
    if (a === 'mute') G.mp.toggleMute(el.dataset.id);
    else if (a === 'block') G.mp.toggleBlock(el.dataset.id);
    else if (a === 'link') copyLink();
    else if (a === 'privacy') { openPrivacy(); return false; }
  });
}
function openPrivacy() {
  const set = (k, v) => {
    G.privacy = { ...G.privacy, [k]: v };
    savePrivacy(G.privacy);
    if (G.mp) G.mp.setPrivacy(G.privacy);
    if (k === 'direct' && !v && G.mp && G.mp.voice.on) toggleVoice();  // no voice through the server
    if (k === 'ptt') $('btnvoice').classList.toggle('ptt', v);
  };
  G.panels.openCustom('privacy', () => privacyPanel(G.privacy, { online: !!G.mp }), (a, el) => {
    if (a === 'toggle') set(el.dataset.set, el.checked);
    else if (a === 'set') set(el.dataset.key, el.dataset.key === 'direct' ? el.dataset.val === 'direct' : el.dataset.val);
    else if (a === 'players') { if (G.mp) openPlayers(); return false; }
    else if (a === 'clear') { clearDeviceData(); location.reload(); return false; }
  });
}
$('btnvoice').classList.toggle('ptt', G.privacy.ptt);

// photo mode: everything on screen goes, you and the players near you strike a pose, click
function photoMode(on = !G.photo) {
  if (on === !!G.photo) return;
  if (on) {
    G.photo = { t: 0, taken: false };
    $('app').classList.add('photo-mode');
    $('photo').hidden = false; $('shot').hidden = true;
    $('pcount3').innerHTML = '<i></i><i></i><i></i>';
    if (G.mode === 'foot' && !G.pending) G.emote = { kind: 'cheer', t: 0, until: 4 };
    if (G.mp) G.mp.photo();
    RemotePlayer.hideTags = !G.privacy.photoNames;
  } else {
    G.photo = null;
    RemotePlayer.hideTags = false;
    $('app').classList.remove('photo-mode');
    $('photo').hidden = true;
    canvas.focus();
  }
}
$('btnphoto').addEventListener('click', () => photoMode());
$('shotclose').addEventListener('click', () => photoMode(false));
function takePhoto() {
  $('flash').classList.remove('go'); void $('flash').offsetWidth; $('flash').classList.add('go');
  audio.beep(1760);
  canvas.toBlob((blob) => {
    if (!blob || !G.photo) return;
    const url = URL.createObjectURL(blob);
    $('shotimg').src = url;
    $('shotsave').href = url;
    $('shotsave').download = `damru26-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`;
    $('shot').hidden = false;
  }, 'image/jpeg', 0.92);
}

$('againbtn').addEventListener('click', () => location.reload());
$('btnmap').addEventListener('click', () => toggleMap());
$('btnsound').addEventListener('click', () => toggleSound());
$('btnfull').addEventListener('click', () => {
  if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
  else goFull(touch);
});
function goFull(sideways) {
  const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) return;
  try {
    const p = req.call(el, { navigationUI: 'hide' });
    const turn = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch (e) { /* not on this device */ } };
    if (sideways) { if (p && p.then) p.then(turn, () => {}); else turn(); }
    else if (p && p.catch) p.catch(() => {});
  } catch (e) { /* refused */ }
}
if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) $('btnfull').hidden = true;
// a laptop with a touch screen
addEventListener('touchstart', () => { if (G.started && $('touch').hidden) showTouch(); }, { passive: true });
function showTouch() { $('touch').hidden = false; $('app').classList.add('touch-ui'); }
// iPhone and iPad
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
// if the phone takes the graphics memory back (e.g. after switching apps for a long time)
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  G.hud?.toast('Graphics were reset by the phone · reloading…', 4);
  setTimeout(() => location.reload(), 1500);
});
function toggleMap() { G.mapOpen = G.hud.toggleMap(); G.mapDrawT = 0; }
function toggleSound() {
  audio.setMuted(!audio.muted);
  $('btnsound').classList.toggle('off', audio.muted);
}

// --- camera ---
const cam = { yaw: Math.PI, pitch: 0.26, dist: 4.2, scale: 1, target: new THREE.Vector3(), cur: 4.2, first: true };
const camScales = [1, 0.6, 1.6];
let camScaleI = 0;
const DIST = { foot: 4.8, camel: 7.4, cart: 7.6, ride: 7.4 };
const HEIGHT = { foot: 1.55, camel: 3.0, cart: 1.75, ride: 2.4 };
const tmp = new THREE.Vector3();

function updateCamera(dt, focus, heading, moving) {
  const look = G.input.consumeLook();
  cam.yaw -= look.x * 0.0055;
  cam.pitch = clamp(cam.pitch + look.y * 0.004, -0.15, 1.25);
  if (look.zoom) cam.scale = clamp(cam.scale * (look.zoom > 0 ? 1.1 : 0.9), 0.45, 2.2);
  if (moving && performance.now() - G.input.lastLook > 1600) cam.yaw = dampAngle(cam.yaw, heading, 1.8, dt);
  if (cam.first) { cam.target.copy(focus); cam.first = false; }
  cam.target.x = damp(cam.target.x, focus.x, 14, dt);
  cam.target.y = damp(cam.target.y, focus.y, 8, dt);
  cam.target.z = damp(cam.target.z, focus.z, 14, dt);
  const want = (G.mode === 'cart' ? G.cart.spec.camDist : DIST[G.mode]) * cam.scale * camScales[camScaleI] * (camera.aspect < 1 ? 1.3 : 1);
  const dir = tmp.set(-Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), -Math.cos(cam.yaw) * Math.cos(cam.pitch));
  // pull in when a building is between the camera and the player
  let d = want;
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * want;
    const x = cam.target.x + dir.x * t, y = cam.target.y + dir.y * t, z = cam.target.z + dir.z * t;
    if (G.C.heightAt(x, z, 0.25) > y - 0.4) { d = Math.max(0.6, t - want / steps); break; }
  }
  cam.cur = d < cam.cur ? d : damp(cam.cur, d, 2.5, dt);
  camera.position.copy(cam.target).addScaledVector(dir, cam.cur);
  camera.position.y = Math.max(0.35, camera.position.y);
  camera.lookAt(cam.target.x, cam.target.y + 0.45 * Math.min(1, cam.cur / 3), cam.target.z);
}

// --- player, riding ---
const fwdOf = (h) => [Math.sin(h), Math.cos(h)];

const ridePos = new THREE.Vector3();
function playerPos() {
  if (G.mode === 'camel') return G.camel.pos;
  if (G.mode === 'cart') return G.cart.pos;
  if (G.mode === 'ride') return G.ride.vehicle.pos;
  return G.player.object.position;
}
function playerHeading() {
  if (G.mode === 'camel') return G.camel.heading;
  if (G.mode === 'cart') return G.cart.heading;
  if (G.mode === 'ride') return G.ride.vehicle.heading;
  return G.heading;
}

// riding together
function board(seat) {
  const o = G.player.object, holder = G.mp.holder(seat.i);
  if (!holder) return;
  holder.add(o);
  const p = seatsOf(seat.i)[seat.seat];
  o.position.set(p[0], p[1], p[2]);
  o.rotation.set(0, 0, 0);
  G.player.play('Seat', 0.2);
  o.rotation.set(0, p[3] || 0, 0);
  G.ride = { i: seat.i, seat: seat.seat, vehicle: seat.vehicle, name: seat.name || 'a friend' };
  G.mode = 'ride';
  G.emote = null;
  G.hud.setMode(seat.i === CAMEL ? `Riding behind ${G.ride.name}` : `Riding in ${G.ride.name}'s e-cart`);
}
function leaveRide() {
  const o = G.player.object, v = G.ride.vehicle;
  scene.attach(o);
  const [fx, fz] = fwdOf(v.heading);
  const side = G.ride.seat % 2 ? 1 : -1;
  o.position.set(v.pos.x - fz * 1.5 * side, 0, v.pos.z + fx * 1.5 * side);
  o.rotation.set(0, v.heading, 0);
  G.heading = v.heading;
  G.speed = 0;
  G.C.resolve(o.position, 0.33);
  G.mode = 'foot';
  G.ride = null;
  G.hud.setMode('On foot');
}

// the vehicles as circles to bump into (not the one I am on)
const circlesOut = [];
function vehicleCircles() {
  const out = circlesOut;
  out.length = 0;
  G.vehicles.forEach((q, i) => {
    if (i === CAMEL ? G.mode === 'camel' : G.mode === 'cart' && i === G.vi) return;
    const fx = Math.sin(q.heading), fz = Math.cos(q.heading);
    if (i === CAMEL) { out.push({ x: q.pos.x + fx * 0.85, z: q.pos.z + fz * 0.85, r: 0.55 }, { x: q.pos.x - fx * 0.75, z: q.pos.z - fz * 0.75, r: 0.55 }); return; }
    for (const off of q.spec.circles) out.push({ x: q.pos.x + fx * off, z: q.pos.z + fz * off, r: q.spec.r });
  });
  return out;
}

// a jump: take-off speed (m/s) and gravity, about 0.9 m high and 0.7 s in the air
const JUMP_V = 5.0, GRAVITY = 14;

function walk(dt) {
  const input = G.input, m = input.move;
  const p = G.player.object.position;
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  let dx = fx * m.y - fz * m.x, dz = fz * m.y + fx * m.x;
  const mag = Math.min(1, Math.hypot(m.x, m.y));
  const target = mag * (m.run ? 13.5 : 3.9);
  G.speed = damp(G.speed, target, target > G.speed ? 6 : 10, dt);
  if (mag > 0.05) {
    const l = Math.hypot(dx, dz);
    dx /= l; dz /= l;
    G.heading = dampAngle(G.heading, Math.atan2(dx, dz), 10, dt);
    G.moveDir = [dx, dz];
  }
  const travel = G.moveDir ? G.speed * dt : 0;
  const steps = Math.max(1, Math.ceil(travel / 0.22));
  const vehicles = vehicleCircles();
  for (let step = 0; step < steps; step++) {
    if (travel > 0.001) {
      p.x += G.moveDir[0] * travel / steps;
      p.z += G.moveDir[1] * travel / steps;
    }
    G.C.resolve(p, 0.33);
    pushOut(p, 0.33, G.obsAll);
    pushOut(p, 0.33, vehicles);
  }
  // jumping: Space (or the Jump button) while on the ground
  if (input.hit('Space') && G.jumpY <= 0) { G.jumpV = JUMP_V; audio.hop(); G.emote = null; }
  if (G.jumpY > 0 || G.jumpV > 0) {
    G.jumpY = Math.max(0, G.jumpY + (G.jumpV - 0.5 * GRAVITY * dt) * dt);
    G.jumpV -= GRAVITY * dt;
    if (G.jumpY === 0) { G.jumpV = 0; audio.land(); }
  }
  p.y = G.jumpY;
  G.player.object.rotation.y = G.heading;
  if (G.emote && (G.speed > 0.6 || mag > 0.3)) G.emote = null;  // walking off ends an emote
  if (G.emote && G.emote.kind === 'dance') G.player.play('Dance', 0.3);
  else G.player.locomote(G.speed);
}

function mountCamel() {
  G.mode = 'camel';
  G.pending = null;
  const o = G.player.object;
  G.camel.seat.add(o);
  o.position.set(0, -0.83, 0.02);
  o.rotation.set(0, 0, 0);
  G.player.play('Seat', 0.2);
  G.camel.kneelTarget = 0;
  G.hud.setMode('Riding the camel');
  G.hud.toast(touch ? 'Stick forward to walk · Run to gallop' : 'W to walk · Shift to gallop · A/D to steer', 4);
}
function dismountCamel() {
  const c = G.camel, o = G.player.object;
  scene.attach(o);
  const [fx, fz] = fwdOf(c.heading);
  o.position.set(c.pos.x + fz * 1.5, 0, c.pos.z - fx * 1.5);
  o.rotation.set(0, c.heading, 0);
  G.heading = c.heading;
  G.speed = 0;
  G.C.resolve(o.position, 0.33);
  G.mode = 'foot';
  G.pending = null;
  c.kneelTarget = 0;
  G.hud.setMode('On foot');
}
function enterCart() {
  const k = G.cart, o = G.player.object, seat = seatsOf(G.vi)[0];
  k.object.add(o);
  o.position.set(seat[0], seat[1], seat[2]);
  o.rotation.set(0, 0, 0);
  G.player.play('Seat', 0.2);
  G.mode = 'cart';
  const v = VEHICLES[G.vi];
  G.hud.setMode(`Driving ${v.name}`);
  const fast = v.type === 'f1' ? ' · Shift for full speed' : v.type === 'kart' ? ' · Shift to go faster' : '';
  G.hud.toast(touch ? 'Stick up to drive · down to brake and reverse' : `W to drive · S to brake/reverse · A/D to steer${fast}${G.mp ? ' · H for the horn' : ''}`, 4);
}
function leaveCart() {
  const k = G.cart, o = G.player.object;
  scene.attach(o);
  const [fx, fz] = fwdOf(k.heading);
  // the driver gets out on their side (the right, in an e-cart)
  const out = k.spec.exit;
  o.position.set(k.pos.x - fz * out + fx * 0.3, 0, k.pos.z + fx * out + fz * 0.3);
  o.rotation.set(0, k.heading, 0);
  G.heading = k.heading;
  G.speed = 0;
  G.C.resolve(o.position, 0.33);
  G.mode = 'foot';
  G.hud.setMode('On foot');
}

// is someone else driving shared vehicle i right now
function remoteDrives(i) { return !!(G.mp && G.mp.drivers[i] && G.mp.drivers[i] !== G.mp.id); }

// on foot: an event board close by, or else the place the player is at: { label, act } or null
function nearbyThing(p) {
  let best = null, bd = 3.2;
  for (const b of G.fest.boards) for (const q of b.points) {
    const d = Math.hypot(p.x - q.x, p.z - q.z);
    if (d < bd) { bd = d; best = b; }
  }
  if (best && best.place) {
    const place = PLACES.find((q) => q.id === best.place);
    if (place) return { label: `· about ${best.title}`, act: () => G.panels.openPlace(place) };
  }
  if (best && best.list) return { label: `to see the Damru '26 events on this board`, act: () => G.panels.openEvents(best.title, best.list) };
  const place = G.hud.current;
  if (place) return { label: `· about ${place.name}`, act: () => G.panels.openPlace(place) };
  return null;
}

function interact(dt) {
  if (G.panels && G.panels.open) { G.hud.prompt(''); return; }
  const input = G.input, use = input.hit('KeyE') || input.hit('Enter');
  const key = touch ? 'Tap <kbd>E</kbd>' : 'Press <kbd>E</kbd>';
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let prompt = '';
  if (G.mode === 'foot' && !G.pending) {
    const p = G.player.object.position;
    // only a vehicle nobody else is driving can be taken (one of each for everyone on the campus)
    const dc = remoteDrives(CAMEL) ? Infinity : Math.hypot(p.x - G.camel.pos.x, p.z - G.camel.pos.z);
    let ki = -1, dk = Infinity;
    for (let i = 1; i < G.vehicles.length; i++) {
      const q = G.vehicles[i], d = Math.hypot(p.x - q.pos.x, p.z - q.pos.z) - q.spec.reach;
      if (d < dk && !remoteDrives(i) && Math.abs(q.speed) < 0.5) { dk = d; ki = i; }
    }
    if (dc < 3.8 && dc - 3.4 <= dk) {
      prompt = `${key} to ride the camel`;
      if (use) { G.pending = 'camel'; G.camel.kneelTarget = 1; G.vehSince = G.time; }
    } else if (ki > 0 && dk < 0) {
      prompt = `${key} to drive ${VEHICLES[ki].name}`;
      if (use) { G.vi = ki; G.vehSince = G.time; enterCart(); }
    } else {
      const seat = G.mp && G.mp.freeSeat(p.x, p.z);
      if (seat) {
        const who = esc(seat.name || 'a friend');
        prompt = seat.i === CAMEL ? `${key} to ride behind ${who} on the camel` : `${key} to sit in ${who}'s e-cart (${seat.free} seat${seat.free > 1 ? 's' : ''} free)`;
        if (use) board(seat);
      } else {
        const it = nearbyThing(p);
        if (it) { prompt = `${key} ${it.label}`; if (use) it.act(); }
      }
    }
  } else if (G.pending === 'camel') {
    prompt = 'The camel is sitting down for you…';
    const p = G.player.object.position;
    G.heading = dampAngle(G.heading, Math.atan2(G.camel.pos.x - p.x, G.camel.pos.z - p.z), 6, dt);
    G.player.object.rotation.y = G.heading;
    if (G.camel.isDown()) mountCamel();
  } else if (G.mode === 'camel') {
    if (G.pending === 'off') {
      prompt = 'The camel is sitting down…';
      if (G.camel.isDown()) dismountCamel();
    } else if (!G.camel.isUp()) {
      prompt = 'Hold on, the camel is standing up…';
    } else {
      const can = Math.abs(G.camel.speed) < 0.6;
      prompt = can ? `${key} to get off` : '';
      if (use && can) { G.pending = 'off'; G.camel.kneelTarget = 1; }
    }
  } else if (G.mode === 'cart') {
    const can = Math.abs(G.cart.speed) < 1;
    prompt = can ? `${key} to get out` : '';
    if (use && can) leaveCart();
  } else if (G.mode === 'ride') {
    const can = Math.abs(G.ride.vehicle.speed) < 1;
    prompt = can ? `${key} to get off` : '';
    if (use && can) leaveRide();
  }
  G.hud.prompt(G.started && !G.mapOpen ? prompt : '');
}

// --- main loop ---
let prevFrame, frames = 0, playFor = 0;
const focus = new THREE.Vector3();
const playerWorld = new THREE.Vector3();
const TEST = params.has('test');
document.addEventListener('visibilitychange', () => {
  prevFrame = undefined;
  graphics?.resetSamples();
});

function frame(now) {
  requestAnimationFrame(frame);
  const raw = prevFrame === undefined ? 1 / 60 : (now - prevFrame) / 1000;
  prevFrame = now;
  tick(Math.min(raw, 0.05), raw, true);
}

function placeMoon(pos) {
  const texel = (SH * 2) / sun.shadow.mapSize.x;
  lightSpace.set(pos.x, 0, pos.z).applyMatrix4(toLight);
  lightSpace.x = Math.round(lightSpace.x / texel) * texel;
  lightSpace.y = Math.round(lightSpace.y / texel) * texel;
  lightSpace.applyMatrix4(fromLight);
  sun.target.position.copy(lightSpace);
  sun.position.copy(lightSpace).addScaledVector(sunDir, 200);
}

function updateMaps(pos, heading) {
  G.mapDrawT = Math.max(0, G.mapDrawT + 1 / 20);
  // the vehicles (with who drives them), the other players and the mission star
  const things = G.things || (G.things = []);
  things.length = 0;
  G.vehicles.forEach((q, i) => {
    const v = VEHICLES[i], n = G.mp && G.mp.driverName(i);
    const grouped = (v.type === 'kart' && i !== 3) || (v.type === 'f1' && i !== 7);
    things.push({ x: q.pos.x, z: q.pos.z, c: v.colour, label: n ? `${v.label} · ${n}` : grouped ? '' : v.type === 'kart' ? 'Go-karts' : v.type === 'f1' ? 'F1 cars' : v.label });
  });
  if (G.mp) things.push(...G.mp.mapThings());
  things.push(...G.missions.markers());
  G.hud.drawMini(pos.x, pos.z, heading, things);
  if (G.mapOpen) G.hud.drawBig(pos.x, pos.z, heading, things);
}

function drawWorld() {
  if (composer) post.render(G.time);
  else renderer.render(scene, camera);
}

const CAMEL_CONTACT = [0.5];
function appendVehicleMovers(movers, invDt) {
  // Remote drivers send their kick events from their own simulation.
  G.vehicles.forEach((q, i) => {
    if (remoteDrives(i)) return;
    const before = G.vehicleBefore[i];
    const camel = i === CAMEL;
    const offsets = camel ? CAMEL_CONTACT : q.spec.circles;
    const r = camel ? 0.95 : q.spec.r, top = camel ? 2.2 : q.spec.type === 'cart' ? 2.0 : 1.0;
    const fx = Math.sin(q.heading), fz = Math.cos(q.heading);
    const dx = (q.pos.x - before.x) * invDt, dz = (q.pos.z - before.z) * invDt;
    const dfx = (fx - Math.sin(before.heading)) * invDt, dfz = (fz - Math.cos(before.heading)) * invDt;
    for (const offset of offsets) {
      movers.push({
        x: q.pos.x + fx * offset, z: q.pos.z + fz * offset, r, top,
        vx: dx + dfx * offset, vz: dz + dfz * offset,
      });
    }
  });
}

function tick(dt, raw, draw) {
  if (!G.player || !G.input || !G.missions) { return; }
  frames++;
  G.time += dt;
  if (G.started && !G.finished) G.playTime += dt;
  wind.value += dt;
  const input = G.input;
  if (G.started) {
    if (input.hit('KeyM')) toggleMap();
    if (input.hit('KeyN')) toggleSound();
    if (input.hit('KeyC')) camScaleI = (camScaleI + 1) % camScales.length;
    if (input.hit('Escape') && G.mapOpen) toggleMap();
    if (G.panels && G.panels.open) G.panels.keys(input);
    // multiplayer: emotes 1-4, voice V, photo P
    for (let i = 1; i <= 4; i++) if (input.hit('Digit' + i) || input.hit('Numpad' + i)) emote(EMOTES[i]);
    if (input.hit('KeyV') && !(G.privacy.ptt && G.mp && G.mp.voice.on)) $('btnvoice').click();
    if (G.mp) G.mp.voice.open = G.privacy.ptt && (input.keys.has('KeyV') || !!G.micHeld) && G.started && chatbox.hidden;
    if (input.hit('KeyH') && G.mode === 'cart' && !G.photo) { audio.horn(0); if (G.mp) G.mp.horn(); }
    if (input.hit('KeyP')) photoMode();
    if (input.hit('Escape') && G.photo) photoMode(false);
  }
  const active = G.started && !G.mapOpen && !(G.panels && G.panels.open) && !G.photo && chatbox.hidden;
  // everyone I bump into
  G.obsAll = G.mp ? G.obstacles.concat(G.mp.circles()) : G.obstacles;
  const me = G.player.object.getWorldPosition(playerWorld);
  const others = [{ x: me.x, z: me.z, r: 0.4 }];
  // vehicles
  const drive = active ? input.drive : { fwd: 0, turn: 0, run: false };
  // the shared vehicles
  G.vehicles.forEach((q, i) => {
    if (remoteDrives(i)) return;
    const mine = i === CAMEL ? G.mode === 'camel' && !G.pending : G.mode === 'cart' && i === G.vi;
    const before = G.vehicleBefore[i];
    before.x = q.pos.x;
    before.z = q.pos.z;
    before.heading = q.heading;
    q.update(dt, mine ? drive : null, G.C, mine ? G.obsAll.concat(vehicleCircles()) : G.obsAll);
    if (q.bump > 1.5) audio.bump(Math.min(1, q.bump / 15), Math.hypot(q.pos.x - me.x, q.pos.z - me.z), 'vehicle');
    if (q.bump) q.bump = 0;
  });
  for (const q of G.vehicles) others.push({ x: q.pos.x, z: q.pos.z, r: q === G.camel ? 1.2 : q.spec.r * 2.2 });
  // player
  if (G.mode === 'foot') {
    if (active && !G.pending) walk(dt);
    else {
      G.speed = damp(G.speed, 0, 10, dt); G.jumpY = G.jumpV = 0; G.player.object.position.y = 0;
      if (G.emote && G.emote.kind === 'dance') G.player.play('Dance', 0.3); else G.player.locomote(G.speed);
    }
    const air = clamp(G.jumpY / 0.35, 0, 1);
    G.player.update(dt * (1 - 0.6 * air));  // legs slow down in the air
    applyJump(G.player, air);
    if (G.emote) {
      G.emote.t += dt;
      if (G.emote.t > G.emote.until) G.emote = null;
      else if (G.emote.kind !== 'dance') applyEmote(G.player, G.emote.kind, G.emote.t, clamp(Math.min(G.emote.t, G.emote.until - G.emote.t) / 0.3, 0, 1));
    }
    // the team spots by the football pitch
    const pad = G.match.padAt(G.player.object.position.x, G.player.object.position.z);
    if (pad >= 0 && pad !== G.team) {
      G.padTime = (G.padTime || 0) + dt;
      if (G.padTime > 0.8) {
        G.team = pad; G.padTime = 0; audio.chime();
        G.hud.toast(pad === 1 ? 'You are on the red team · score in the north goal' : pad === 2 ? 'You are on the blue team · score in the south goal' : 'You left your team', 3.5);
      }
    } else G.padTime = 0;
  } else if (G.mode === 'ride') {
    const holder = G.mp && G.mp.holder(G.ride.i);
    if (!holder) leaveRide();
    else {
      if (G.player.object.parent !== holder) holder.add(G.player.object);
      G.player.update(dt);
      applySeat(G.player, G.ride.i === CAMEL ? 'camel' : 'cart');
    }
  } else {
    G.player.update(dt);
    applySeat(G.player, G.mode === 'cart' ? G.cart.spec.pose : G.mode);
  }
  paintTeam();
  G.ring.visible = G.team > 0 && G.mode === 'foot';
  G.ring.position.set(G.player.object.position.x, 0.04, G.player.object.position.z);
  interact(dt);
  // students
  G.crowd.update(dt, camera.position, others);
  // physics: the player, the camel and the e-cart push the balls and cones about
  if (G.physics) {
    const pp = playerPos(), inv = 1 / Math.max(dt, 1e-3);
    if (!G.prevP) G.prevP = pp.clone();
    let pvx = (pp.x - G.prevP.x) * inv, pvz = (pp.z - G.prevP.z) * inv;
    if (Math.hypot(pvx, pvz) > 25) pvx = pvz = 0;  // a jump in position (a teleport), not a run
    G.prevP.copy(pp);
    const movers = [];
    if (G.mode === 'foot') movers.push({ x: pp.x, z: pp.z, r: 0.35, vx: pvx, vz: pvz, bottom: G.jumpY || 0, top: 1.8 + (G.jumpY || 0) });
    appendVehicleMovers(movers, inv);
    const near = G.mp && G.mp.host ? G.mp.positions([pp]) : pp;
    G.physics.update(dt, movers, G.obsAll, near, (b, k) => audio.bump(k, Math.hypot(b.pos.x - pp.x, b.pos.z - pp.z), b.kind));
    if (G.mp) { G.mp.blendBalls(dt); G.mp.blendVehicles(dt); }
    // the football match
    if (G.match.update(dt, G.time, !G.mp || G.mp.host, G.physics.bodies) && G.mp) G.mp.ballT = 0;
  }
  // camera
  const pos = playerPos(), heading = playerHeading();
  focus.set(pos.x, (G.mode === 'cart' ? G.cart.spec.camH : HEIGHT[G.mode]) + (G.mode === 'camel' ? -0.9 * G.camel.kneel : 0) + (G.mode === 'foot' ? G.jumpY * 0.5 : 0), pos.z);
  const rideSpeed = G.mode === 'ride' ? G.ride.vehicle.speed : G.mode === 'camel' ? G.camel.speed : G.cart.speed;
  const moving = G.mode === 'foot' ? G.speed > 0.5 : Math.abs(rideSpeed) > 0.5;
  if (G.debugCam) { camera.position.copy(G.debugCam.pos); camera.lookAt(G.debugCam.look); }
  else updateCamera(dt, focus, heading, moving);
  // Keep world shadows when Auto is under load, but redraw the map less often.
  const shadowStride = graphics?.level >= 3 ? 3 : graphics?.level >= 2 ? 2 : 1;
  if (draw && renderer.shadowMap.enabled && frames % shadowStride === 0) {
    placeMoon(pos);
    renderer.shadowMap.needsUpdate = true;
  }
  // places, missions and the maps
  if (G.started) {
    const fresh = G.hud.checkPlaces(pos.x, pos.z);
    if (fresh) {
      audio.chime();
      if (G.hud.found.size === PLACES.length && !G.finished) {
        G.finished = true;
        const mins = Math.floor(G.playTime / 60), secs = Math.round(G.playTime % 60);
        setTimeout(() => G.hud.finish(`You found all ${PLACES.length} places in ${mins} min ${secs} s. Happy Damru '26!`), 2500);
      }
    }
    G.missions.update(dt, pos, G.mode);
    G.hud.update(dt);
    if ((G.panelT = (G.panelT || 0) - dt) <= 0) {
      G.panelT = 1;
      if (G.panels.kind === 'players') G.panels.redraw();
    }
    G.mapDrawT = (G.mapDrawT || 0) - dt;
    if (G.mapDrawT <= 0) updateMaps(pos, heading);
  }
  // the other players, and my chat bubble
  if (G.mp) G.mp.update(dt, camera, audio.muted, PEOPLE_M * 1.6);
  if (G.mp) {
    const v = $('btnvoice'), talk = G.mp.voice.level > 0.05;
    if (talk !== v.classList.contains('talk')) v.classList.toggle('talk', talk);
  }
  G.player.object.getWorldPosition(playerWorld);
  me.y += G.mode === 'foot' ? 2.2 : 1.9;
  G.bubble.update(dt, me, camera.position.distanceTo(me));
  // world animation (flags, the fest) and sound
  for (const a of G.world.anims) a(G.time);
  const concert = G.missions ? G.missions.concert : 0.25;
  G.fest.update(G.time, dt, concert, camera.position);
  weather.update(G.time, dt, camera.position);  // the evening turns to night
  if ((G.skyT = (G.skyT || 0) - dt) <= 0) {
    G.skyT = 1; skyText.textContent = weather.label;
    const np = $('nowplaying'), song = audio.songTitle, txt = song ? `♪ ${song} · Navjot Ahuja` : '';
    if (np && np.textContent !== txt) np.textContent = txt;
  }
  // reflections follow the sky (High)
  if (env && Q === 'high' && (graphics?.level ?? 0) < 2 && (env.timer -= dt) <= 0 && (Math.abs(weather.dusk - env.dusk) > 0.05 || Math.abs(weather.now.cloud - env.cloud) > 0.08)) {
    env.timer = 5;
    takeEnvironment(weather.dusk, weather.now.cloud, G.time);
  }
  if (G.lampLights) G.lampLights(dt, pos);
  const cp = G.camel.pos;
  if (G.mode !== 'cart' && frames % 10 === 0) {  // the nearest wheeled vehicle's motor is the one heard
    let best = 1e9;
    for (let i = 1; i < G.vehicles.length; i++) { const q = G.vehicles[i].pos, d = Math.hypot(q.x - pos.x, q.z - pos.z); if (d < best) { best = d; G.vi = i; } }
  }  // the nearer cart's motor is heard
  const kp = G.cart.pos;
  audio.update(dt, {
    mode: G.mode,
    walkSpeed: G.mode === 'foot' ? G.speed : 0,
    camelSpeed: G.camel.speed,
    camelNear: G.mode === 'camel' ? 1 : clamp(1 - Math.hypot(cp.x - pos.x, cp.z - pos.z) / 30, 0, 1),
    cartSpeed: G.cart.speed,
    cartNear: clamp(1 - Math.hypot(kp.x - pos.x, kp.z - pos.z) / 30, 0, 1),
    dholDist: Math.hypot(pos.x - DHOL[0], pos.z - DHOL[1]),
    stageDist: Math.hypot(pos.x - STAGE.x, pos.z - STAGE.z),
    stallDist: Math.hypot(pos.x - (MIDDLE_GROUND.x0 + MIDDLE_GROUND.x1) / 2, (pos.z - (MIDDLE_GROUND.z0 + MIDDLE_GROUND.z1) / 2) * 1.8),
    concert,
  });
  input.endFrame();
  if (G.nearby) G.nearby.update(dt, G.debugCam ? G.debugCam.pos : pos);
  if (G.grass) G.grass.update(dt, G.debugCam ? G.debugCam.pos : pos);
  if (draw) {
    G.contactShadows?.(pos, G.mode === 'foot', G.jumpY);
    drawWorld();
  }
  // photo mode: three dots count down, then the picture is taken from the frame just drawn
  if (G.photo && !G.photo.taken) {
    G.photo.t += raw;
    const left = 3 - Math.floor(G.photo.t / 0.6);
    const dots = $('pcount3').children;
    for (let i = 0; i < dots.length; i++) dots[i].style.visibility = i < left ? 'visible' : 'hidden';
    if (G.photo.t > 1.8 && draw) { G.photo.taken = true; takePhoto(); }
  }
  if (!draw || !graphics || document.hidden) return;
  playFor += Math.min(raw, 0.25);
  if (playFor > 1.5 && graphics.sample(raw)) {
    if (post) {
      if (post.ao) post.ao.enabled = graphics.level < 2;
      post.bloom.enabled = graphics.level < 3;
      composer = graphics.level < 4 ? post.composer : null;
    }
    resize();
  }
}
if (TEST) {
  // headless checks drive the loop by hand
  const wait = setInterval(() => { if (G.player && G.started) { clearInterval(wait); window.DONE = true; } }, 200);
}

// for headless checks only (?test)
if (TEST) window.GAME = {
  G, camera, scene, renderer, cam, audio, weather, quality: Q, ultra: ULTRA, post, graphics, gpu: GPU, touch,
  look(px, py, pz, lx, ly, lz) { G.debugCam = { pos: new THREE.Vector3(px, py, pz), look: new THREE.Vector3(lx, ly, lz) }; },
  setView(x, z, yaw, pitch = 0.26) { G.debugCam = null; G.player.object.position.set(x, 0, z); G.heading = yaw; cam.yaw = yaw; cam.pitch = pitch; cam.first = true; },
  step(n = 30, dt = 1 / 30) { for (let i = 0; i < n; i++) tick(dt, dt, i === n - 1); },
  key(code, on = true) { if (on) { G.input.keys.add(code); G.input.pressed.add(code); } else G.input.keys.delete(code); },
  emote, board, photoMode, openChat, setLook, openPlayers, openPrivacy, interact,
};
