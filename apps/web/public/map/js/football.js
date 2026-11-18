// the team football match on the football ground
import * as THREE from 'three';
import { FOOTBALL } from './layout.js';
import { lerp } from './util.js';

const PX = 2.5, CZ = (FOOTBALL.z0 + FOOTBALL.z1) / 2;
const NORTH = FOOTBALL.z0 + 2, SOUTH = FOOTBALL.z1 - 2;  // goal lines
const WIN = 5;
export const PADS = [
  { team: 1, x: -12.6, z: CZ - 5, colour: 0xe0352b },
  { team: 0, x: -12.6, z: CZ, colour: 0xf2efe8 },
  { team: 2, x: -12.6, z: CZ + 5, colour: 0x2f6fe0 },
];

function board() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.125), mat);
  return { mesh, c, g: c.getContext('2d'), tex };
}

export class Match {
  constructor(scene) {
    this.red = 0; this.blue = 0; this.winner = 0; this.winLeft = 0;
    this.resets = [];
    this.group = new THREE.Group();
    this.group.name = 'match';
    scene.add(this.group);
    // the boards over both goals, on two posts
    this.boards = [];
    const post = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.5, metalness: 0.5 });
    for (const [gz, dir] of [[NORTH, -1], [SOUTH, 1]]) {
      const b = board();
      b.mesh.position.set(PX, 3.35, gz + dir * 1.5);
      this.group.add(b.mesh);
      for (const k of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 8), post);
        p.position.set(PX + k * 1.7, 1.45 + 0.35, gz + dir * 1.52);
        this.group.add(p);
      }
      this.boards.push(b);
    }
    // the team spots
    this.pads = PADS.map((pd) => {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: pd.colour, transparent: true, opacity: 0.55, depthWrite: false }));
      disc.position.y = 0.05;
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.12, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: pd.colour, toneMapped: false }));
      ring.position.y = 0.055;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), new THREE.MeshStandardMaterial({ color: pd.colour, side: THREE.DoubleSide, emissive: pd.colour, emissiveIntensity: 0.25 }));
      flag.position.set(0.35 - 1.1, 1.6, 0);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.85, 6), new THREE.MeshStandardMaterial({ color: 0xdddddd }));
      pole.position.set(-1.1, 0.92, 0);
      g.add(disc, ring, flag, pole);
      g.position.set(pd.x, 0, pd.z);
      this.group.add(g);
      return { ...pd, g, ring, flag, on: 0 };
    });
    this.draw();
  }

  draw() {
    for (const b of this.boards) {
      const { c, g, tex } = b;
      g.fillStyle = '#101216'; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#3a3d44'; g.lineWidth = 6; g.strokeRect(3, 3, c.width - 6, c.height - 6);
      g.textBaseline = 'middle'; g.textAlign = 'center';
      if (this.winner) {
        g.fillStyle = this.winner === 1 ? '#ff5a4a' : '#5a92ff';
        g.font = '800 64px system-ui, -apple-system, "Segoe UI", sans-serif';
        g.fillText(this.winner === 1 ? 'RED WINS!' : 'BLUE WINS!', c.width / 2, c.height / 2 + 4);
      } else {
        g.font = '800 92px system-ui, -apple-system, "Segoe UI", sans-serif';
        g.fillStyle = '#ff5a4a'; g.fillText(String(this.red), c.width * 0.27, c.height / 2 + 6);
        g.fillStyle = '#ffffff'; g.fillText(':', c.width / 2, c.height / 2 + 2);
        g.fillStyle = '#5a92ff'; g.fillText(String(this.blue), c.width * 0.73, c.height / 2 + 6);
        g.fillStyle = '#ff5a4a'; g.fillRect(24, 22, 16, 116);
        g.fillStyle = '#5a92ff'; g.fillRect(c.width - 40, 22, 16, 116);
      }
      tex.needsUpdate = true;
    }
  }

  // the score, as the host sends it
  get state() { return [this.red, this.blue, this.winner, Math.round(this.winLeft * 10) / 10]; }
  set state(s) {
    const [r, b, w, left] = s;
    if (r !== this.red || b !== this.blue || w !== this.winner) {
      const scored = r + b > this.red + this.blue;
      this.red = r; this.blue = b; this.winner = w; this.winLeft = left;
      this.draw();
      if (scored && this.onGoal) this.onGoal(w);
    } else this.winLeft = left;
  }

  // which team spot (if any) is at x, z
  padAt(x, z) {
    for (const p of this.pads) if (Math.hypot(x - p.x, z - p.z) < 1.0) return p.team;
    return -1;
  }

  // host: this game keeps the score; balls: the physics bodies. Returns true when the score changed
  update(dt, time, host, balls) {
    for (const p of this.pads) p.flag.rotation.y = Math.sin(time * 2 + p.team) * 0.25;
    let changed = false;
    if (this.winner) {
      this.winLeft -= dt;
      if (host && this.winLeft <= 0) { this.red = this.blue = 0; this.winner = 0; this.draw(); changed = true; }
    }
    // balls back to the centre spot a moment after a goal
    for (let i = this.resets.length - 1; i >= 0; i--) {
      const r = this.resets[i];
      if ((r.t -= dt) > 0) continue;
      r.b.pos.set(PX + (Math.random() - 0.5) * 0.4, r.b.r + 0.6, CZ);
      r.b.vel.set(0, 0, 0); r.b.spin.set(0, 0, 0); r.b.rest = 0;
      r.b.scored = false;
      r.b.lastGoalPos = null;
      this.resets.splice(i, 1);
    }
    for (const b of balls) {
      if (b.kind !== 'football' || b.scored) continue;
      const p = b.pos, last = b.lastGoalPos;
      let team = 0;
      if (host && last) {
        const north = NORTH - b.r, south = SOUTH + b.r;
        if (last.z >= north && p.z < north) team = 1;
        else if (last.z <= south && p.z > south) team = 2;
        if (team) {
          const line = team === 1 ? north : south;
          const fraction = (line - last.z) / (p.z - last.z);
          const x = lerp(last.x, p.x, fraction), y = lerp(last.y, p.y, fraction);
          if (Math.abs(x - PX) + b.r > 2.44 || y + b.r > 1.94) team = 0;
        }
      }
      if (last) last.copy(p);
      else b.lastGoalPos = p.clone();
      if (!team) continue;
      b.scored = true;
      this.resets.push({ b, t: 1.6 });
      if (this.winner) continue;
      if (team === 1) this.red++; else this.blue++;
      if (this.red >= WIN || this.blue >= WIN) { this.winner = this.red >= WIN ? 1 : 2; this.winLeft = 9; }
      this.draw();
      changed = true;
      if (this.onGoal) this.onGoal(this.winner);
    }
    return changed;
  }

  // where the fireworks go when a team wins
  get centre() { return new THREE.Vector3(PX, 18, CZ); }
}
