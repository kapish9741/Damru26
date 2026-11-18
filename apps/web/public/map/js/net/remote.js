// another player as seen on this screen
import * as THREE from 'three';
import { applySeat, applyJump, applyEmote } from '../characters.js';
import { VEHICLES, CAMEL } from '../vehicles.js';
import { clamp, dampAngle } from '../util.js';

export const EMOTES = [null, 'wave', 'dance', 'clap', 'cheer'];
export const TEAM_COLOUR = [null, 0xe0352b, 0x2f6fe0];
// mode: on foot, riding the camel, driving a wheeled vehicle (an e-cart, a go-kart or an F1 car)
export const MODE = { foot: 0, camel: 1, cart: 2, ride: 3, kneel: 4 };

// what a player sends about 15 times a second (numbers only, so it stays small)
export const S = { veh: 10, vx: 11, vz: 12, vh: 13, vs: 14, vk: 15, ride: 16, seat: 17, voice: 18, flags: 19, since: 20 };
const LERP = [1, 2, 3, 5, 8, 11, 12, 14, 15, 18], ANGLES = [4, 13], STEPS = [6, 7, 9, 10, 16, 17, 19, 20];

// where the people sit
export const SEATS = {
  cart: [[-0.3, -0.01, 0.33], [0.3, -0.01, 0.33], [-0.3, -0.01, -0.57], [0.3, -0.01, -0.57], [-0.3, -0.01, -1.23, Math.PI], [0.3, -0.01, -1.23, Math.PI]],  // 0 is the driver
  camel: [[0, -0.83, 0.02], [0, -0.81, -0.5]],  // 0 is the rider
  kart: [[0, -0.62, -0.32]],
  f1: [[0, -0.64, -0.14]],
};
// the seats of vehicle i
export const seatsOf = (i) => SEATS[VEHICLES[i].type];

const lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

// A label on a little canvas, as a sprite
function textSprite(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  s.renderOrder = 10;
  s.userData = { c, g: c.getContext('2d'), tex };
  return s;
}

function rounded(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// splits a message into lines that fit
function wrap(g, text, max) {
  const words = text.split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > max && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

// A chat bubble for anyone (the local player too)
export class Bubble {
  constructor() {
    this.sprite = textSprite(512, 256);
    this.sprite.visible = false;
    this.left = 0;
  }
  say(text) {
    const { c, g, tex } = this.sprite.userData;
    g.clearRect(0, 0, c.width, c.height);
    g.font = '600 34px system-ui, -apple-system, "Segoe UI", sans-serif';
    const lines = wrap(g, text, 440);
    const w = Math.min(500, Math.max(...lines.map((l) => g.measureText(l).width)) + 44), h = lines.length * 42 + 30;
    const x = (c.width - w) / 2, y = c.height - h - 22;
    g.fillStyle = 'rgba(255,255,255,0.94)'; rounded(g, x, y, w, h, 22); g.fill();
    g.beginPath(); g.moveTo(c.width / 2 - 14, y + h - 1); g.lineTo(c.width / 2, y + h + 18); g.lineTo(c.width / 2 + 14, y + h - 1); g.fill();
    g.fillStyle = '#1b1612'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, c.width / 2, y + 15 + 21 + i * 42));
    tex.needsUpdate = true;
    this.sprite.scale.set(2.2, 1.1, 1);
    this.sprite.visible = true;
    this.left = 6 + text.length * 0.05;
  }
  update(dt, at, dist) {
    if (this.left > 0 && (this.left -= dt) <= 0) this.sprite.visible = false;
    if (RemotePlayer.hideTags && this.left > 0) { this.sprite.material.opacity = 0; return; }
    if (!this.sprite.visible) return;
    this.sprite.position.copy(at);
    this.sprite.material.opacity = clamp((40 - dist) / 10, 0, 1) * clamp(this.left / 0.4, 0, 1);
  }
}

export class RemotePlayer {
  // true while a photo is taken without names
  static hideTags = false;

  // ctx: { scene, people, vehicle(kind), driverOf(kind), holder(kind) }: the shared camel
  constructor(id, meta, ctx) {
    this.id = id;
    this.ctx = ctx;
    this.meta = {};
    this.snaps = [];
    this.off = null;
    this.s = null;  // the state drawn this frame
    this.lastHeard = performance.now();
    this.speaking = 0;
    this.group = new THREE.Group();
    this.group.name = 'remote-' + id;
    ctx.scene.add(this.group);
    this.tag = textSprite(512, 128);
    this.tag.scale.set(1.9, 0.475, 1);
    this.tag.visible = false;
    ctx.scene.add(this.tag);
    this.bubble = new Bubble();
    ctx.scene.add(this.bubble.sprite);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false }));
    this.ring.position.y = 0.04;
    this.ring.visible = false;
    ctx.scene.add(this.ring);
    this.setMeta(meta);
  }

  setMeta(meta) {
    const lookChanged = meta.look !== this.meta.look || !this.person;
    const nameChanged = meta.name !== this.meta.name;
    this.meta = { ...meta };
    if (lookChanged) this.build();
    if (nameChanged || lookChanged) this.drawTag();
  }

  build() {
    const { people } = this.ctx, look = this.meta.look | 0;
    if (this.person) { this.person.object.removeFromParent(); }
    this.person = look >= 8 ? people.woman(look - 8) : people.man(look);
    this.person.object.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.group.add(this.person.object);
    // the shirt, for team colours
    this.shirts = this.person.clothes ? this.person.clothes.map((m) => ({ m, c: m.color.clone(), all: true })) : [];
    if (!this.person.clothes) this.person.object.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.color) return;
      const n = o.material.name || '';
      if (look >= 8 || n === 'Wolf3D_Outfit_Top') this.shirts.push({ m: o.material, c: o.material.color.clone(), all: look >= 8 });
    });
    this.team = -1;
  }

  setTeam(t) {
    if (t === this.team) return;
    this.team = t;
    const col = TEAM_COLOUR[t];
    for (const s of this.shirts) {
      if (!col) s.m.color.copy(s.c);
      else if (s.all) s.m.color.copy(s.c).lerp(new THREE.Color(col), 0.45);
      else s.m.color.setHex(col);
    }
    this.ring.visible = !!col;
    if (col) this.ring.material.color.setHex(col);
    this.drawTag();
  }

  drawTag() {
    const { c, g, tex } = this.tag.userData;
    g.clearRect(0, 0, c.width, c.height);
    g.font = '700 46px system-ui, -apple-system, "Segoe UI", sans-serif';
    const name = (this.meta.name || 'Player').slice(0, 16);
    const w = Math.min(500, g.measureText(name).width + (this.speaking ? 110 : 60)), x = (c.width - w) / 2;
    g.fillStyle = 'rgba(12,10,8,0.62)'; rounded(g, x, 26, w, 76, 38); g.fill();
    const col = TEAM_COLOUR[this.team];
    if (col) { g.fillStyle = '#' + col.toString(16).padStart(6, '0'); g.beginPath(); g.arc(x + 32, 64, 11, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name, c.width / 2 + (col ? 12 : 0) - (this.speaking ? 22 : 0), 66);
    if (this.speaking) {
      // a little speaker with waves
      const sx = x + w - 62, sy = 64;
      g.fillStyle = '#7dffa0';
      g.beginPath(); g.moveTo(sx, sy - 7); g.lineTo(sx + 8, sy - 7); g.lineTo(sx + 18, sy - 16); g.lineTo(sx + 18, sy + 16); g.lineTo(sx + 8, sy + 7); g.lineTo(sx, sy + 7); g.closePath(); g.fill();
      g.strokeStyle = '#7dffa0'; g.lineWidth = 4;
      for (const r of [12, 21]) { g.beginPath(); g.arc(sx + 16, sy, r, -0.8, 0.8); g.stroke(); }
    }
    tex.needsUpdate = true;
  }

  // A state from the network
  receive(d) {
    const now = performance.now();
    this.lastHeard = now;
    const sample = now - d[0];
    if (this.off === null || sample < this.off) this.off = sample;
    else this.off += (sample - this.off) * 0.02;  // follows a slowly growing delay
    const snaps = this.snaps;
    if (snaps.length && d[0] <= snaps[snaps.length - 1][0]) return;  // old, out of order
    snaps.push(d);
    if (snaps.length > 30) snaps.shift();
  }

  say(text) { this.bubble.say(text); }

  // the state for now (played back 110 ms late, in between two states)
  sample(now) {
    const snaps = this.snaps;
    if (!snaps.length) return null;
    const t = now - this.off - 110;
    let a = snaps[0], b = null;
    for (let i = snaps.length - 1; i >= 0; i--) if (snaps[i][0] <= t) { a = snaps[i]; b = snaps[i + 1] || null; break; }
    const out = a.slice();
    if (b) {
      const k = clamp((t - a[0]) / Math.max(1, b[0] - a[0]), 0, 1);
      for (const i of LERP) out[i] = a[i] + (b[i] - a[i]) * k;
      for (const i of ANGLES) out[i] = lerpA(a[i], b[i], k);
      if (k > 0.5) for (const i of STEPS) out[i] = b[i];
    } else {
      // no newer state yet
      const ex = clamp((t - a[0]) / 1000, 0, 0.3);
      if (a[6] === MODE.foot) { out[1] += Math.sin(a[4]) * a[5] * ex; out[3] += Math.cos(a[4]) * a[5] * ex; }
      if (a[S.veh] >= 0) { out[S.vx] += Math.sin(a[S.vh]) * a[S.vs] * ex; out[S.vz] += Math.cos(a[S.vh]) * a[S.vs] * ex; }
    }
    return out;
  }

  // the vehicle this player drives (or is getting on, for the camel), from their state
  static driving(s) {
    if (!s) return -1;
    const mode = s[6] | 0;
    if (mode === MODE.camel || mode === MODE.kneel) return CAMEL;
    if (mode === MODE.cart) { const i = s[S.veh] | 0; return i > 0 && i < VEHICLES.length ? i : -1; }
    return -1;
  }

  // now: ms; cam: camera position; far: how far off they are drawn in full. The shared vehicles
  update(dt, now, cam, far = 1e9) {
    const s = this.sample(now);
    this.s = s;
    const P = this.person;
    if (!s || !P) { this.group.visible = false; return; }
    this.group.visible = true;
    this.setTeam(s[9] | 0);
    // the vehicle they drive
    const mine = RemotePlayer.driving(s), drives = mine >= 0 && this.ctx.driverOf(mine) === this.id;
    if (drives) {
      const v = this.ctx.vehicle(mine);
      v.pos.set(s[S.vx], 0, s[S.vz]); v.heading = s[S.vh]; v.speed = s[S.vs];
      if (mine === CAMEL) { v.kneel = s[S.vk]; v.t += dt; } else v.steer = s[S.vk];
      v.object.rotation.y = v.heading;
      v.pose(dt);
    }
    // where they are
    const mode = s[6] | 0, o = P.object;
    let parent = this.group, seat = null, seatKind = null;
    if (drives) { parent = this.ctx.holder(mine); seat = SEATS[VEHICLES[mine].type][0]; seatKind = mine === CAMEL ? 'camel' : VEHICLES[mine].type; }
    else if (mode === MODE.ride) {
      const vi = s[S.ride] | 0, h = vi >= 0 && vi < VEHICLES.length && this.ctx.holder(vi);
      const seats = h && SEATS[VEHICLES[vi].type];
      if (h && seats.length > 1) { parent = h; seat = seats[clamp(s[S.seat] | 0, 1, seats.length - 1)]; seatKind = vi === CAMEL ? 'camel' : 'cart'; }
    }
    if (o.parent !== parent) parent.add(o);
    if (seat) { o.position.set(seat[0], seat[1], seat[2]); o.rotation.set(0, seat[3] || 0, 0); }
    else { o.position.set(s[1], s[2], s[3]); o.rotation.set(0, s[4], 0); }
    // how they move
    const head = o.getWorldPosition(this.headPos || (this.headPos = new THREE.Vector3()));
    const dCam = cam.distanceTo(head);
    this.group.visible = dCam < far;
    this.animT = (this.animT || 0) + dt;
    const every = dCam < 35 ? 0 : dCam < far ? 4 : 0;
    this.frame = (this.frame || 0) + 1;
    if (this.group.visible && (!every || this.frame % every === 0)) {
      const step = this.animT;
      this.animT = 0;
      const emote = EMOTES[s[7] | 0];
      if (seatKind) { P.play('Seat', 0.2); P.update(step); applySeat(P, seatKind); }
      else {
        if (emote === 'dance') P.play('Dance', 0.3);
        else P.locomote(s[5]);
        const air = clamp(s[2] / 0.35, 0, 1);
        P.update(step * (1 - 0.6 * air));
        applyJump(P, air);
        if (emote && emote !== 'dance') applyEmote(P, emote, s[8], clamp(s[8] / 0.3, 0, 1));
      }
    } else if (!this.group.visible) this.animT = 0;
    // the ring under their feet (team colour), the name and the bubble over their head
    this.ring.position.set(head.x, 0.04, head.z);
    this.ring.visible = this.team > 0 && !seatKind;
    head.y += seatKind ? 1.55 : 2.0;
    const d = cam.distanceTo(head);
    const show = this.blocked || RemotePlayer.hideTags ? 0 : clamp((10 - d) / 2, 0, 1);
    this.tag.visible = show > 0.01;
    this.tag.position.copy(head);
    this.tag.material.opacity = show;
    const speaking = this.speaking > 0.08;
    if (speaking !== this._spk) { this._spk = speaking; this.drawTag(); }
    const bubbleAt = this.bubbleAt || (this.bubbleAt = new THREE.Vector3());
    this.bubble.update(dt, bubbleAt.copy(head).setY(head.y + (this.tag.visible ? 0.75 : 0.45)), d);
  }

  // circles that the local player and vehicles bump into
  circles(out) {
    const s = this.s;
    if (!s) return;
    const mode = s[6] | 0;
    if (mode === MODE.foot || mode === MODE.kneel) out.push({ x: s[1], z: s[3], r: 0.34 });
  }

  // what pushes the balls
  movers(out) {
    const s = this.s;
    if (!s) return;
    if ((s[6] | 0) === MODE.foot) out.push({ x: s[1], z: s[3], r: 0.35, vx: Math.sin(s[4]) * s[5], vz: Math.cos(s[4]) * s[5], top: 1.8 + s[2] });
  }

  dispose() {
    for (const o of [this.group, this.tag, this.bubble.sprite, this.ring]) if (o) o.removeFromParent();
    if (this.person) this.person.object.removeFromParent();
  }
}
