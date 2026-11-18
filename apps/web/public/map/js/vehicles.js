// every vehicle on the campus, shared by all the players
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Cart, CART_SPEC } from './cart.js';
import { SPAWN } from './layout.js';

export const KART_SPEC = {
  type: 'kart', wheelbase: 1.15, max: 13, boost: 18, accel: 9, brake: 12, reverse: 3, drag: 2.2,
  grip: 11, lean: 0.022, steer: 0.62, steerFall: 0.3, circles: [0.55, -0.45], r: 0.62, wheelR: 0.14, reach: 2.6,
  camDist: 5.0, camH: 1.25, pose: 'kart', exit: 1.2,
};
export const F1_SPEC = {
  type: 'f1', wheelbase: 3.1, max: 24, boost: 36, accel: 13, brake: 22, reverse: 4, drag: 2.6,
  grip: 17, lean: 0.016, steer: 0.5, steerFall: 0.36, circles: [1.7, 0.4, -1.1], r: 0.78, wheelR: 0.33, reach: 3.0,
  camDist: 6.8, camH: 1.3, pose: 'f1', exit: 1.5,
};

// [type, what the prompts call it, the map label, map colour, paint]
export const VEHICLES = [
  { type: 'camel', name: 'the camel', label: 'Camel', colour: '#c58b4c' },
  { type: 'cart', name: 'the e-cart', label: 'E-cart', colour: '#f2f2f2', paint: 0xf3f3f0 },
  { type: 'cart', name: 'the saffron e-cart', label: 'Saffron e-cart', colour: '#f0a83a', paint: 0xf0a83a },
  { type: 'kart', name: 'the red go-kart', label: 'Go-kart', colour: '#e8413c', paint: 0xe0302a },
  { type: 'kart', name: 'the yellow go-kart', label: 'Go-kart', colour: '#f2c230', paint: 0xf0bf1c },
  { type: 'kart', name: 'the green go-kart', label: 'Go-kart', colour: '#3cc06a', paint: 0x24a052 },
  { type: 'kart', name: 'the blue go-kart', label: 'Go-kart', colour: '#3a7cf0', paint: 0x2a62d8 },
  { type: 'f1', name: 'the red F1 car', label: 'F1 car', colour: '#ff3b30', paint: 0xc8101c },
  { type: 'f1', name: 'the teal F1 car', label: 'F1 car', colour: '#22c3c3', paint: 0x0f9a9e },
];
VEHICLES.forEach((v, i) => { v.i = i; });
export const CAMEL = 0;

// where each vehicle waits at the start
export function spawnOf(i) {
  if (i === 0) return SPAWN.camel;
  if (i === 1) return SPAWN.cart;
  if (i === 2) return SPAWN.cart2;
  if (i < 7) return SPAWN.karts[i - 3];
  return SPAWN.f1[i - 7];
}

// builds vehicle i
export function makeVehicle(i) {
  const v = VEHICLES[i];
  if (v.type === 'cart') return new Cart(v.paint, CART_SPEC);
  if (v.type === 'kart') return new GoKart(v.paint);
  return new F1Car(v.paint);
}

const std = (o) => new THREE.MeshStandardMaterial(o);
const rb = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);

// four wheels on pivots (the front ones steer)
function addWheels(car, spots, r, width, tyre, rim) {
  car.wheels = [];
  for (const [x, z, front] of spots) {
    const pivot = new THREE.Group();
    pivot.position.set(x, r, z);
    car.object.add(pivot);
    const spin = new THREE.Group();
    pivot.add(spin);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, width, 20).rotateZ(Math.PI / 2), tyre);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, width + 0.01, 12).rotateZ(Math.PI / 2), rim);
    t.castShadow = true;
    spin.add(t, h);
    car.wheels.push({ pivot, spin, front });
  }
}

// A go-kart: a low tube frame, a bucket seat, side pods and a number on the nose
export class GoKart extends Cart {
  constructor(paint) { super(paint, KART_SPEC); this.object.name = 'kart'; }

  build() {
    const o = this.object;
    const paint = std({ color: this.paint, metalness: 0.25, roughness: 0.35 });
    const black = std({ color: 0x17181a, roughness: 0.6 });
    const steel = std({ color: 0xb8bcc2, metalness: 0.85, roughness: 0.3 });
    const tyre = std({ color: 0x141414, roughness: 0.92 });
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      o.add(m);
      return m;
    };
    // frame and floor tray
    add(rb(0.9, 0.05, 1.7, 0.02), black, 0, 0.12, 0);
    for (const x of [-0.42, 0.42]) add(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 8).rotateX(Math.PI / 2), steel, x, 0.14, 0);
    // nose with a number board, front bumper and side pods
    add(rb(0.8, 0.18, 0.42, 0.08), paint, 0, 0.24, 0.78);
    add(rb(0.34, 0.24, 0.03, 0.02), std({ color: 0xffffff, roughness: 0.5 }), 0, 0.34, 0.66, -0.35);
    add(rb(1.15, 0.08, 0.1, 0.04), black, 0, 0.16, 1.02);
    for (const x of [-0.58, 0.58]) add(rb(0.22, 0.2, 0.86, 0.08), paint, x, 0.22, 0.02);
    // seat, steering column and wheel
    add(rb(0.46, 0.08, 0.44, 0.04), black, 0, 0.2, -0.32);
    add(rb(0.46, 0.5, 0.08, 0.04), black, 0, 0.42, -0.56, 0.35);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), steel, 0, 0.36, 0.34, 1.05);
    this.wheel = new THREE.Group();
    this.wheel.position.set(0, 0.52, 0.14);
    this.wheel.rotation.x = -1.0;
    o.add(this.wheel);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 20), black);
    this.wheel.add(rim);
    // engine at the back, with its exhaust
    add(rb(0.3, 0.26, 0.26, 0.05), steel, 0.3, 0.3, -0.62);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 8).rotateX(Math.PI / 2), steel, 0.45, 0.26, -0.82);
    add(rb(1.1, 0.12, 0.1, 0.04), black, 0, 0.18, -0.92);
    addWheels(this, [[-0.56, 0.62, true], [0.56, 0.62, true], [-0.6, -0.62, false], [0.6, -0.62, false]], 0.14, 0.2, tyre, steel);
  }
}

// an F1 car: a long nose with the front wing, the cockpit with its halo, side pods
export class F1Car extends Cart {
  constructor(paint) { super(paint, F1_SPEC); this.object.name = 'f1'; }

  build() {
    const o = this.object;
    const paint = std({ color: this.paint, metalness: 0.45, roughness: 0.25 });
    const carbon = std({ color: 0x1b1c20, metalness: 0.3, roughness: 0.45 });
    const white = std({ color: 0xf2f2f2, roughness: 0.4 });
    const tyre = std({ color: 0x121212, roughness: 0.9 });
    const rim = std({ color: 0x2a2b2e, metalness: 0.7, roughness: 0.35 });
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      o.add(m);
      return m;
    };
    // floor and the main body, tapering into the nose
    add(rb(1.4, 0.05, 3.6, 0.02), carbon, 0, 0.1, -0.1);
    add(rb(0.62, 0.42, 2.4, 0.16), paint, 0, 0.38, -0.25);
    const nose = add(new THREE.CylinderGeometry(0.08, 0.26, 1.5, 12).rotateX(Math.PI / 2), paint, 0, 0.3, 1.65);
    nose.scale.set(1, 0.7, 1);
    // front wing with end plates
    add(rb(1.7, 0.04, 0.38, 0.02), carbon, 0, 0.12, 2.38);
    add(rb(1.6, 0.03, 0.2, 0.01), paint, 0, 0.17, 2.3, -0.15);
    for (const x of [-0.86, 0.86]) add(rb(0.03, 0.2, 0.42, 0.01), carbon, x, 0.18, 2.36);
    // side pods with their air intakes
    for (const x of [-0.52, 0.52]) {
      add(rb(0.44, 0.34, 1.4, 0.14), paint, x, 0.3, -0.35);
      add(rb(0.34, 0.2, 0.05, 0.04), carbon, x, 0.38, 0.36);
    }
    // cockpit opening, engine cover with the air box, and the halo
    add(rb(0.44, 0.06, 0.72, 0.1), carbon, 0, 0.6, 0.18);
    add(rb(0.34, 0.42, 1.2, 0.14), paint, 0, 0.66, -0.88);
    add(rb(0.22, 0.2, 0.3, 0.08), carbon, 0, 0.92, -0.42);
    const halo = add(new THREE.TorusGeometry(0.28, 0.025, 8, 24, Math.PI), carbon, 0, 0.7, 0.24, -Math.PI / 2 + 0.1);
    halo.rotation.z = 0;
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 8), carbon, 0, 0.66, 0.5, 0.45);
    // rear wing on its pillar, a white number on the engine cover
    add(rb(1.0, 0.05, 0.34, 0.02), carbon, 0, 0.98, -1.85);
    add(rb(0.96, 0.03, 0.2, 0.01), paint, 0, 1.06, -1.8, 0.2);
    for (const x of [-0.5, 0.5]) add(rb(0.03, 0.42, 0.4, 0.01), carbon, x, 0.88, -1.85);
    add(rb(0.06, 0.5, 0.12, 0.02), carbon, 0, 0.7, -1.8);
    add(rb(0.02, 0.18, 0.26, 0.01), white, 0.175, 0.72, -0.9);
    add(rb(0.02, 0.18, 0.26, 0.01), white, -0.175, 0.72, -0.9);
    // a small steering wheel inside the cockpit
    this.wheel = new THREE.Group();
    this.wheel.position.set(0, 0.62, 0.38);
    this.wheel.rotation.x = -1.2;
    o.add(this.wheel);
    this.wheel.add(new THREE.Mesh(rb(0.24, 0.12, 0.03, 0.02), carbon));
    addWheels(this, [[-0.8, 1.55, true], [0.8, 1.55, true], [-0.8, -1.35, false], [0.8, -1.35, false]], 0.33, 0.36, tyre, rim);
  }
}
