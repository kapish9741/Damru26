// things you can knock about
import * as THREE from 'three';

const GRAV = 9.8;
const KINDS = {
  football: { r: 0.11, mass: 0.43, bounce: 0.68, roll: 0.9, air: 0.006, kick: 1.18, lift: 0.3 },
  beach: { r: 0.42, mass: 0.24, bounce: 0.8, roll: 1.1, air: 0.065, kick: 1.27, lift: 0.45 },
  cone: { r: 0.2, mass: 1.1, bounce: 0.3, roll: 2.8, air: 0.015, kick: 0.92, lift: 0.17 },
};

function footballMesh(r) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 128);
  g.fillStyle = '#1a1a1a';
  const patch = (x, y, s) => {
    g.beginPath();
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.9); }
    g.closePath(); g.fill();
  };
  for (let i = 0; i < 5; i++) { patch(i * 51.2 + 10, 34, 13); patch(i * 51.2 + 36, 94, 13); }
  patch(128, 4, 30); patch(128, 124, 30);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }));
}

function beachMesh(r, i) {
  const g = new THREE.SphereGeometry(r, 24, 16);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  const sets = [[0xe8322b, 0xffffff, 0xf2c12e, 0x2f7de1, 0xffffff, 0x2fb35a], [0xff6fa8, 0xffffff, 0x35c6d6, 0xffd23c, 0xffffff, 0x8a5be0]][i % 2];
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k), y = pos.getY(k), z = pos.getZ(k);
    const seg = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 6) % 6;
    c.setHex(Math.abs(y) > r * 0.9 ? 0xffffff : sets[seg]);
    col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }));
}

function coneMesh() {
  const grp = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: 0xff6a12, roughness: 0.5, emissive: 0x3a1200 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4, emissive: 0x202020 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 16), orange); cone.position.y = 0.06; grp.add(cone);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.08, 16), white); band.position.y = 0.08; grp.add(band);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), orange); base.position.y = -0.18; grp.add(base);
  return grp;
}

export class Physics {
  constructor(scene, C) {
    this.C = C;
    this.bodies = [];
    this.active = [];
    this.group = new THREE.Group();
    this.group.name = 'physics';
    scene.add(this.group);
    this._q = new THREE.Quaternion();
    this._axis = new THREE.Vector3();
  }

  add(kind, x, z, i = 0) {
    const k = KINDS[kind];
    const mesh = kind === 'football' ? footballMesh(k.r) : kind === 'beach' ? beachMesh(k.r, i) : coneMesh();
    mesh.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    mesh.position.set(x, k.r, z);
    this.group.add(mesh);
    const b = { kind, ...k, mesh, pos: mesh.position, vel: new THREE.Vector3(), spin: new THREE.Vector3(), rest: 1 };
    this.bodies.push(b);
    return b;
  }

  // Movers are cylinders at their end-of-frame positions, with horizontal velocity.
  update(dt, movers, people, camPos, onHit) {
    dt = Math.min(dt, 1 / 20);
    if (dt <= 0) return;
    const near = Array.isArray(camPos) ? camPos : [camPos];
    const active = this.active;
    active.length = 0;
    let stepsPerSecond = 90;
    for (const b of this.bodies) {
      b.mesh.visible = near.some((q) => (b.pos.x - q.x) ** 2 + (b.pos.z - q.z) ** 2 < 110 ** 2);
      if (!b.mesh.visible) continue;
      active.push(b);
      if (b.rest <= 1.2) stepsPerSecond = Math.max(stepsPerSecond, Math.hypot(b.vel.x, b.vel.z) / b.r);
    }
    if (!active.length) return;
    for (const m of movers) {
      const speed = Math.hypot(m.vx, m.vz);
      if (speed < 1) continue;
      // A moving car can launch a nearby resting ball to full speed in this frame.
      for (const b of active) {
        const dx = b.pos.x - m.x, dz = b.pos.z - m.z;
        const reach = m.r + b.r + (speed + Math.abs(b.vel.x) + Math.abs(b.vel.z)) * dt;
        if (dx * dx + dz * dz < reach * reach) stepsPerSecond = Math.max(stepsPerSecond, speed * 1.35 / b.r);
      }
    }
    const steps = Math.min(24, Math.ceil(dt * stepsPerSecond)), h = dt / steps;
    for (let step = 1; step <= steps; step++) {
      const rewind = (steps - step) * h;
      for (const b of active) this.step(b, h, rewind, movers, people, onHit);
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          const a = active[i], b = active[j];
          if (a.rest <= 1.2 || b.rest <= 1.2) this.collideBodies(a, b);
        }
      }
    }
  }

  collideBodies(a, b) {
    const dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y, dz = b.pos.z - a.pos.z;
    const reach = a.r + b.r, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= reach * reach) return;
    const d = Math.sqrt(d2);
    const nx = d > 1e-6 ? dx / d : 1, ny = d > 1e-6 ? dy / d : 0, nz = d > 1e-6 ? dz / d : 0;
    const ia = 1 / a.mass, ib = 1 / b.mass, invMass = ia + ib;
    const push = (reach - d) / invMass;
    this.separate(a, -nx * push * ia, -nz * push * ia);
    this.separate(b, nx * push * ib, nz * push * ib);
    a.pos.y = Math.max(a.r, a.pos.y - ny * push * ia);
    b.pos.y = Math.max(b.r, b.pos.y + ny * push * ib);
    const vn = (b.vel.x - a.vel.x) * nx + (b.vel.y - a.vel.y) * ny + (b.vel.z - a.vel.z) * nz;
    if (vn >= 0) return;
    const impulse = -(1 + Math.min(a.bounce, b.bounce)) * vn / invMass;
    a.vel.x -= nx * impulse * ia; a.vel.y -= ny * impulse * ia; a.vel.z -= nz * impulse * ia;
    b.vel.x += nx * impulse * ib; b.vel.y += ny * impulse * ib; b.vel.z += nz * impulse * ib;
    a.rest = b.rest = 0;
  }

  step(b, h, rewind, movers, people, onHit) {
    const p = b.pos, v = b.vel;
    for (const m of movers) {
      if (p.y - b.r > m.top || p.y + b.r < (m.bottom ?? 0)) continue;
      const mx = m.x - m.vx * rewind, mz = m.z - m.vz * rewind;
      const dx = p.x - mx, dz = p.z - mz, reach = m.r + b.r;
      const d2 = dx * dx + dz * dz;
      if (d2 >= reach * reach) continue;
      const d = Math.sqrt(d2);
      const nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0;
      const penetration = reach - d;
      const wall = this.separate(b, nx * penetration, nz * penetration);
      if (wall) {
        this.reflect(b, wall.x, wall.z);
        continue;
      }
      const moverIn = m.vx * nx + m.vz * nz;
      const approach = moverIn - (v.x * nx + v.z * nz);
      if (approach <= 0.05) continue;
      const driven = moverIn > 0.2;
      const impulse = Math.min(55, approach * (driven ? b.kick : 1 + b.bounce * 0.5));
      v.x += nx * impulse; v.z += nz * impulse;
      if (driven) {
        v.y = Math.max(v.y, Math.min(9, moverIn * b.lift));
        b.spin.set(nz, 0, -nx).multiplyScalar(impulse / b.r * 0.4);
        if (this.onKick) this.onKick(b);
      }
      b.rest = 0;
      if (onHit) onHit(b, Math.min(1, impulse / 12));
    }
    if (b.rest > 1.2) return;
    const wasGrounded = p.y <= b.r + 1e-4 && v.y <= 0;
    if (!wasGrounded) {
      const drag = 1 / (1 + b.air * v.length() * h);
      v.multiplyScalar(drag);
    }
    v.y -= GRAV * h;
    p.addScaledVector(v, h);
    if (p.y < b.r) {
      p.y = b.r;
      if (v.y < -1.2) {
        if (onHit) onHit(b, Math.min(1, -v.y / 10));
        v.y = -v.y * b.bounce;
      } else v.y = 0;
      const f = Math.exp(-b.roll * h);
      v.x *= f; v.z *= f;
    }
    const hit = this.C.resolve(p, b.r, p.y - b.r);
    if (hit) this.reflect(b, hit.x, hit.z);
    if (p.y - b.r < 1.8) {
      for (const q of people) this.bounceOff(b, q.x, q.z, q.r);
    }
    // spin: rolling on the ground, tumbling in the air
    const sp = Math.hypot(v.x, v.z);
    if (p.y <= b.r + 0.01 && sp > 0.02) b.spin.set(v.z, 0, -v.x).divideScalar(b.r);
    const w = b.spin.length();
    if (w > 0.01) {
      this._axis.copy(b.spin).divideScalar(w);
      this._q.setFromAxisAngle(this._axis, w * h);
      b.mesh.quaternion.premultiply(this._q);
    }
    if (p.y <= b.r + 0.01 && sp < 0.08 && Math.abs(v.y) < 0.1) { b.rest += h; v.set(0, 0, 0); b.spin.set(0, 0, 0); } else b.rest = 0;
  }

  // Correct overlap without displacing the body through a thin wall.
  separate(b, dx, dz) {
    const p = b.pos;
    const steps = Math.ceil(Math.hypot(dx, dz) / (b.r * 0.5));
    for (let i = 0; i < steps; i++) {
      p.x += dx / steps;
      p.z += dz / steps;
      const hit = this.C.resolve(p, b.r, p.y - b.r);
      if (hit && hit.x * dx + hit.z * dz < -1e-7) return hit;
    }
    return null;
  }

  // push a ball out of a point / circle on the ground plane and bounce it back
  bounceOff(b, cx, cz, cr) {
    const p = b.pos;
    const dx = p.x - cx, dz = p.z - cz, reach = b.r + cr;
    const d2 = dx * dx + dz * dz;
    if (d2 >= reach * reach) return;
    const d = Math.sqrt(d2);
    const nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0;
    const penetration = reach - d;
    const wall = this.separate(b, nx * penetration, nz * penetration);
    if (wall) this.reflect(b, wall.x, wall.z);
    else this.reflect(b, nx, nz);
  }

  reflect(b, nx, nz) {
    const v = b.vel, vn = v.x * nx + v.z * nz;
    if (vn >= 0) return;
    v.x -= (1 + b.bounce) * vn * nx;
    v.z -= (1 + b.bounce) * vn * nz;
    b.rest = 0;
  }
}
