// real grass on the lawns
import * as THREE from 'three';
import { SPLAT } from './ground.js';
import { WALL } from './layout.js';
import { rng } from './util.js';
import { wind } from './trees.js';
import { Nearby } from './nearby.js';

const CELL = 16;  // metres: one draw call per square of lawn this size

function tuftGeometry(R, blades) {
  const pos = [], col = [], nor = [], uv = [];
  const root = new THREE.Color(0x55682f), mid = new THREE.Color(0x7c9644), tip = new THREE.Color(0xb4c877);
  const at = (t) => (t < 0.5 ? root.clone().lerp(mid, t * 2) : mid.clone().lerp(tip, (t - 0.5) * 2));
  for (let b = 0; b < blades; b++) {
    const a = R() * Math.PI * 2, rad = Math.sqrt(R()) * 0.3, bx = Math.cos(a) * rad, bz = Math.sin(a) * rad;
    const yaw = R() * Math.PI * 2, h = 0.05 + R() * 0.1, w = 0.009 + R() * 0.009, lean = 0.25 + R() * 0.7;
    const dx = Math.cos(yaw), dz = Math.sin(yaw), sx = -dz, sz = dx;
    const pt = (t, side) => {
      const out = lean * h * t * t, ww = w * (1 - 0.85 * t) * side;
      return [bx + dx * out + sx * ww, h * t * (1 - 0.15 * t), bz + dz * out + sz * ww];
    };
    // a wide base piece and a pointed tip
    const tris = [[[0, -1], [0, 1], [0.55, 1]], [[0, -1], [0.55, 1], [0.55, -1]], [[0.55, -1], [0.55, 1], [1, 0]]];
    for (const tri of tris) for (const [t, side] of tri) {
      pos.push(...pt(t, side));
      const c = at(t);
      col.push(c.r, c.g, c.b);
      nor.push(0, 1, 0);  // lit like the lawn itself
      uv.push(side * 0.5 + 0.5, t);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

// world: what buildWorld returned (its ground map, footprints and height check). Returns { group
export function buildGrass(scene, world, { quality, ultra }) {
  if (quality === 'low' || !world.ground || !world.ground.splatCanvas) return null;
  const step = ultra ? 0.42 : quality === 'high' ? 0.55 : 0.85;  // metres between tufts
  const far = ultra ? 52 : quality === 'high' ? 42 : 32;  // metres the grass is drawn to
  const R = rng(4242);
  const sc = world.ground.splatCanvas;
  const img = sc.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, sc.width, sc.height).data;
  const grassy = (x, z) => {
    const px = Math.floor((x - SPLAT.x0) / SPLAT.size * sc.width), pz = Math.floor((z - SPLAT.z0) / SPLAT.size * sc.height);
    if (px < 0 || pz < 0 || px >= sc.width || pz >= sc.height) return false;
    const i = (pz * sc.width + px) * 4;
    return img[i] > 150 && img[i + 1] < 110 && img[i + 2] < 90;
  };
  // paths, courts, buildings and stalls (the mini-map's shapes), in a grid so the check is quick
  const m = 0.3, G = 8, blocks = new Map();
  for (const f of world.map) {
    if (f.kind === 'ground' || f.kind === 'zone' || f.kind === 'line') continue;
    for (let gx = Math.floor((f.x0 - m) / G); gx <= Math.floor((f.x1 + m) / G); gx++) for (let gz = Math.floor((f.z0 - m) / G); gz <= Math.floor((f.z1 + m) / G); gz++) {
      const k = gx * 4096 + gz;
      if (!blocks.has(k)) blocks.set(k, []);
      blocks.get(k).push(f);
    }
  }
  const free = (x, z) => {
    const list = blocks.get(Math.floor(x / G) * 4096 + Math.floor(z / G));
    if (!list) return true;
    for (const f of list) if (x > f.x0 - m && x < f.x1 + m && z > f.z0 - m && z < f.z1 + m) return false;
    return true;
  };
  const cells = new Map();
  let count = 0;
  for (let z = WALL.z0 + 1; z < WALL.z1 - 1; z += step) for (let x = WALL.x0 + 1; x < WALL.x1 - 1; x += step) {
    const px = x + (R() - 0.5) * step, pz = z + (R() - 0.5) * step;
    if (!grassy(px, pz) || !free(px, pz) || world.C.heightAt(px, pz) !== 0) continue;
    const k = Math.floor(px / CELL) * 4096 + Math.floor(pz / CELL);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(px, pz);
    count++;
  }
  if (!count) return null;

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.82, metalness: 0, depthWrite: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = wind;
    sh.uniforms.uFar = { value: far };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWind, uFar;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 gRoot = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float gTip = uv.y * uv.y;
        float gPhase = uWind * 1.6 + gRoot.x * 0.31 + gRoot.z * 0.23;
        transformed.x += (sin(gPhase) * 0.035 + sin(gPhase * 2.7 + 1.3) * 0.012) * gTip;
        transformed.z += cos(gPhase * 0.8 + 0.7) * 0.025 * gTip;
        transformed.y *= 1.0 - smoothstep(uFar * 0.62, uFar * 0.97, distance(gRoot.xz, cameraPosition.xz));`);
    // both sides of a blade face up for the light (no dark backs)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  mat.customProgramCacheKey = () => 'grass';
  const geo = tuftGeometry(R, ultra ? 18 : quality === 'high' ? 14 : 10);
  const group = new THREE.Group();
  group.name = 'grass';
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  for (const list of cells.values()) {
    const n = list.length / 2;
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      const k = 0.8 + R() * 0.6;
      q.setFromAxisAngle(Y, R() * Math.PI * 2);
      m4.compose(p.set(list[i * 2], 0.02, list[i * 2 + 1]), q, s.set(k, k * (0.8 + R() * 0.5), k));
      mesh.setMatrixAt(i, m4);
      // patches of fresher and drier grass
      const dry = R() < 0.12 ? 0.25 + R() * 0.3 : 0;
      const v = 0.86 + R() * 0.28;
      mesh.setColorAt(i, col.setRGB(v * (1 + dry * 0.55), v * (1 + dry * 0.15), v * (1 - dry * 0.3)));
    }
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    mesh.renderOrder = 1;  // after everything solid
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  scene.add(group);
  const near = new Nearby(far + 2);
  near.add(group);
  near.update(0, new THREE.Vector3(1e6, 0, 1e6), true);
  return { group, count, far, update(dt, pos, force) { near.update(dt, pos, force); } };
}
