// the campus e-cart
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, damp } from './util.js';
import { BASKETBALL, PAVING } from './layout.js';
import { pushOut } from './camel.js';

// how a wheeled vehicle drives and how big it is
export const CART_SPEC = {
  type: 'cart', wheelbase: 2.3, max: 12.5, boost: 19, accel: 5.5, brake: 7, reverse: 2.8, drag: 1.4,
  grip: 7, lean: 0.045, steer: 0.6, steerFall: 0.36, circles: [1.2, 0, -1.2], r: 0.72, wheelR: 0.29, reach: 3.4,
  camDist: 7.6, camH: 1.75, pose: 'cart', exit: 1.4,
};

const PAVED = [...PAVING.map(([, rect]) => rect), BASKETBALL];
const isPaved = ({ x, z }) => PAVED.some((r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1);

export class Cart {
  // paint: the body colour (the first e-cart is white, the second saffron); spec: how it drives
  constructor(paint = 0xf3f3f0, spec = CART_SPEC) {
    this.paint = paint;
    this.spec = spec;
    this.object = new THREE.Group();
    this.object.name = 'cart';
    this.object.rotation.order = 'YXZ';
    this.pos = this.object.position;
    this.heading = 0;
    this.speed = 0;
    this.steer = 0;
    this.wheelSpin = 0;
    this.lastSpeed = 0;
    this.traction = 1;
    this.offsetPoint = { x: 0, z: 0 };
    this.build();
  }

  build() {
    const std = (o) => new THREE.MeshStandardMaterial(o);
    const paint = std({ color: this.paint, metalness: 0.3, roughness: 0.3 });
    const maroon = std({ color: 0x7d1a22, metalness: 0.2, roughness: 0.4 });
    const black = std({ color: 0x1a1b1d, roughness: 0.55 });
    const seat = std({ color: 0x222326, roughness: 0.45 });
    const chrome = std({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.25 });
    const tyre = std({ color: 0x151515, roughness: 0.9 });
    const glass = std({ color: 0xbfd6e0, metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.25 });
    const lamp = std({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 0.8 });
    const o = this.object;
    const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = o) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const rb = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, r);
    // chassis and floor
    add(rb(1.32, 0.22, 3.5, 0.08), black, 0, 0.36, 0);
    add(rb(1.3, 0.06, 2.9, 0.03), black, 0, 0.5, -0.15);
    // front cowl with lights and a maroon stripe
    add(rb(1.36, 0.62, 0.75, 0.16), paint, 0, 0.72, 1.45);
    add(rb(1.38, 0.08, 0.77, 0.03), maroon, 0, 0.62, 1.45);
    for (const x of [-0.45, 0.45]) add(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), lamp, x, 0.85, 1.83, Math.PI / 2);
    add(rb(1.4, 0.16, 0.12, 0.05), black, 0, 0.42, 1.86);  // bumper
    add(rb(1.4, 0.16, 0.12, 0.05), black, 0, 0.42, -1.86);
    // dashboard and steering (driver on the right, as in India)
    add(rb(1.3, 0.12, 0.45, 0.04), black, 0, 1.0, 1.08);
    const column = add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), black, -0.33, 1.1, 0.88, -0.5);
    column.castShadow = false;
    this.wheel = new THREE.Group();
    this.wheel.position.set(-0.33, 1.3, 0.76);
    this.wheel.rotation.x = -0.95;
    o.add(this.wheel);
    add(new THREE.TorusGeometry(0.18, 0.02, 8, 24), black, 0, 0, 0, 0, 0, 0, this.wheel);
    add(new THREE.BoxGeometry(0.34, 0.025, 0.03), black, 0, 0, 0, 0, 0, 0, this.wheel);
    // body sides behind the cowl
    for (const x of [-0.66, 0.66]) add(rb(0.06, 0.32, 2.75, 0.02), paint, x, 0.66, -0.3);
    // three benches
    const bench = (z, back, facing = 1) => {
      add(rb(1.2, 0.14, 0.5, 0.05), seat, 0, 0.78, z);
      add(rb(1.2, 0.48, 0.1, 0.05), seat, 0, 1.07, z - facing * 0.27, -facing * 0.12);
      add(rb(1.24, 0.32, 0.44, 0.03), paint, 0, 0.56, z);
      if (back) add(rb(1.26, 0.05, 0.1, 0.02), chrome, 0, 1.32, z - facing * 0.3);
    };
    bench(0.35, true);
    bench(-0.55, true);
    bench(-1.25, false, -1);
    this.seatDriver = new THREE.Vector3(-0.3, 0.85, 0.35);
    // roof on four posts, with the university's name
    for (const [x, z] of [[-0.6, 1.0], [0.6, 1.0], [-0.6, -1.45], [0.6, -1.45]]) {
      add(new THREE.CylinderGeometry(0.025, 0.025, 1.45, 8), chrome, x, 1.7, z, z > 0 ? -0.08 : 0);
    }
    add(rb(1.42, 0.08, 2.75, 0.04), paint, 0, 2.43, -0.22);
    add(rb(1.46, 0.12, 2.79, 0.04), maroon, 0, 2.36, -0.22);
    const label = canvasLabel('RISHIHOOD UNIVERSITY');
    for (const s of [-1, 1]) {
      const m = add(new THREE.PlaneGeometry(2.0, 0.11), label, s * 0.735, 2.36, -0.22, 0, s * Math.PI / 2, 0);
      m.castShadow = false;
    }
    // windscreen
    const ws = add(new THREE.PlaneGeometry(1.2, 0.95), glass, 0, 1.75, 1.03, -0.08);
    ws.castShadow = false;
    // wheels
    this.wheels = [];
    for (const [x, z, front] of [[-0.6, 1.15, true], [0.6, 1.15, true], [-0.6, -1.15, false], [0.6, -1.15, false]]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.29, z);
      o.add(pivot);
      const spin = new THREE.Group();
      pivot.add(spin);
      const tg = new THREE.CylinderGeometry(0.29, 0.29, 0.2, 22); tg.rotateZ(Math.PI / 2);
      add(tg, tyre, 0, 0, 0, 0, 0, 0, spin);
      const hg = new THREE.CylinderGeometry(0.16, 0.16, 0.21, 12); hg.rotateZ(Math.PI / 2);
      add(hg, chrome, 0, 0, 0, 0, 0, 0, spin);
      const bar = add(new THREE.BoxGeometry(0.22, 0.05, 0.3), black, 0, 0, 0, 0, 0, 0, spin);
      bar.castShadow = false;
      this.wheels.push({ pivot, spin, front });
    }
  }

  get forward() { return new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading)); }

  // ctl: {fwd, turn, run} while driven, else null (parked: rolls to a stop)
  update(dt, ctl, C, obstacles) {
    const S = this.spec, fwd = ctl ? ctl.fwd : 0, turn = ctl ? ctl.turn : 0;
    const tilt = this.object.rotation;
    if (!ctl && !this.speed && !this.steer && !tilt.x && !tilt.z) return;
    const grip = isPaved(this.pos) ? 1 : S.type === 'f1' ? 0.65 : 0.8;
    this.traction = damp(this.traction, grip, 9, dt);
    const max = (ctl && ctl.run ? S.boost : S.max) * this.traction;
    if (fwd > 0.1) {
      if (this.speed < 0) this.speed = Math.min(0, this.speed + S.brake * fwd * this.traction * dt);
      else if (this.speed < max) {
        const pull = 1 - 0.78 * (this.speed / max) ** 2;
        this.speed = Math.min(max, this.speed + S.accel * fwd * pull * this.traction * dt);
      }
    } else if (fwd < -0.1) {
      if (this.speed > 0) this.speed = Math.max(0, this.speed + S.brake * fwd * this.traction * dt);
      else this.speed = Math.max(-S.reverse, this.speed + 2.2 * fwd * dt);
    } else {
      const drag = (S.drag / this.traction + 0.003 * this.speed * this.speed) * dt;
      this.speed = Math.sign(this.speed) * Math.max(0, Math.abs(this.speed) - drag);
    }
    if (this.speed > max) this.speed = damp(this.speed, max, 2, dt);
    const speed = Math.abs(this.speed);
    const steerLimit = S.steer - S.steerFall * clamp(speed / S.boost, 0, 1);
    this.steer = damp(this.steer, turn * steerLimit, 6, dt);
    if (!turn && Math.abs(this.steer) < 1e-4) this.steer = 0;

    // Cap cornering force at the available tyre grip. Advance the nose by less
    // than half a collider radius per step, including as it swings into a turn.
    const turnRate = this.turnRate();
    const travel = (speed + Math.abs(turnRate) * S.wheelbase) * dt;
    const steps = Math.max(1, Math.ceil(travel / (S.r * 0.45))), h = dt / steps;
    const p = this.offsetPoint;
    let impact = 0;
    for (let step = 0; step < steps && this.speed; step++) {
      const yaw = this.turnRate() * h;
      const moveHeading = this.heading + yaw * 0.5;
      this.pos.x += Math.sin(moveHeading) * this.speed * h;
      this.pos.z += Math.cos(moveHeading) * this.speed * h;
      this.heading += yaw;
      const fx = Math.sin(this.heading), fz = Math.cos(this.heading);
      for (const off of S.circles) {
        p.x = this.pos.x + fx * off; p.z = this.pos.z + fz * off;
        const hit = C.resolve(p, S.r) || pushOut(p, S.r, obstacles);
        if (!hit) continue;
        this.pos.x = p.x - fx * off; this.pos.z = p.z - fz * off;
        const into = -(hit.x * fx + hit.z * fz) * Math.sign(this.speed);
        if (into > 0.15) impact = Math.max(impact, into);
      }
      if (impact > 0.15) {
        this.bump = Math.abs(this.speed) * impact;
        this.speed *= impact > 0.85 ? -0.12 : 1 - impact;
        break;
      }
    }
    this.object.rotation.y = this.heading;
    this.pose(dt);
  }

  turnRate() {
    const S = this.spec;
    const yaw = (this.speed / S.wheelbase) * Math.tan(this.steer);
    const grip = S.grip * this.traction / Math.max(1, Math.abs(this.speed));
    return clamp(yaw, -grip, grip);
  }

  // wheels turning and steering, and the steering wheel (also for a vehicle another player drives)
  pose(dt) {
    const S = this.spec, tilt = this.object.rotation;
    const acceleration = (this.speed - this.lastSpeed) / Math.max(dt, 1e-3);
    this.lastSpeed = this.speed;
    tilt.x = damp(tilt.x, S.lean * clamp(-acceleration / 15, -1, 1) * 0.55, 8, dt);
    tilt.z = damp(tilt.z, S.lean * clamp(this.speed * this.turnRate() / S.grip, -1, 1), 8, dt);
    if (Math.abs(tilt.x) < 1e-4) tilt.x = 0;
    if (Math.abs(tilt.z) < 1e-4) tilt.z = 0;
    this.wheelSpin += (this.speed / S.wheelR) * dt;
    for (const w of this.wheels) {
      w.spin.rotation.x = this.wheelSpin;
      if (w.front) w.pivot.rotation.y = this.steer;
    }
    if (this.wheel) this.wheel.rotation.z = -this.steer * 2.2;
  }
}

function canvasLabel(text) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 56;
  const g = c.getContext('2d');
  g.fillStyle = '#7d1a22'; g.fillRect(0, 0, 1024, 56);
  g.fillStyle = '#ffffff'; g.font = 'bold 40px "Avenir Next", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 512, 30);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, side: THREE.DoubleSide });
}
