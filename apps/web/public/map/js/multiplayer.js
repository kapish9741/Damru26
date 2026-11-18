// multiplayer: everyone who plays is on the same campus
import * as THREE from 'three';
import { SupabaseTransport, LocalTransport } from './net/transport.js';
import { PeerLink } from './net/peers.js';
import { RemotePlayer, MODE, TEAM_COLOUR, S, seatsOf } from './net/remote.js';
import { VEHICLES, CAMEL } from './vehicles.js';
import { SUPABASE_URL, SUPABASE_KEY } from './net/config.js';
import { supabase } from './net/auth.js';
import { hidePersonal, hideRude } from './social.js';

const RATE = 1 / 15, BALL_RATE = 1 / 8;
// supabase free plan: 100 messages a second for the whole project, and going over disconnects
// everyone. so messages that have to go through the server (no direct link) get a budget: about 36
// a second shared by the room, split between the players, nearest first
const RELAY_ROOM_BUDGET = 36;
// new direct links set up per second (each one is an offer + answer through supabase)
const LINKS_PER_SEC = 3;
const VOICE_GAIN = 2.6;  // other players' voices
export const online = () => !!(SUPABASE_URL && SUPABASE_KEY) || new URLSearchParams(location.search).get('net') === 'local';

export function newId() {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 10);
}


// proximity voice chat
class Voice {
  constructor(audio) {
    this.audio = audio;
    this.on = false;
    this.streams = new Map();
    this.track = null;
    this.level = 0;
    this.ptt = false;  // push to talk: the microphone sends only while `open`
    this.open = false;
  }

  get ctx() { return this.audio.ctx; }

  async toggle(links) {
    if (this.on) {
      this.on = false;
      for (const l of links) l.setMic(null);
      if (this.track) this.track.enabled = false;
      return false;
    }
    if (!this.stream) {
      // speech only: one channel, the browser's echo and noise removal and level control
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      this.track = this.stream.getAudioTracks()[0];
      if (this.ctx) {
        const src = this.ctx.createMediaStreamSource(this.stream);
        this.meter = this.ctx.createAnalyser(); this.meter.fftSize = 512;
        src.connect(this.meter);
      }
    }
    this.track.enabled = !this.ptt || this.open;
    this.on = true;
    for (const l of links) if (l.open) l.setMic(this.track, this.stream);
    return true;
  }

  // A player's voice
  attach(id, stream) {
    const ctx = this.ctx;
    if (!ctx) return;
    this.detach(id);
    // Chrome only plays a WebRTC stream through Web Audio while a media element holds it too
    const el = new Audio();
    el.muted = true; el.srcObject = stream;
    el.play().catch(() => {});
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser(); an.fftSize = 512;
    const pan = ctx.createPanner();
    Object.assign(pan, { panningModel: 'HRTF', distanceModel: 'linear', refDistance: 5, maxDistance: 35, rolloffFactor: 0.9 });
    const g = ctx.createGain(); g.gain.value = VOICE_GAIN;
    src.connect(an); src.connect(pan); pan.connect(g); g.connect(this.bus());
    this.streams.set(id, { el, src, an, pan, g, buf: new Uint8Array(an.fftSize) });
  }

  // where every voice goes
  bus() {
    if (!this.limiter) {
      const ctx = this.ctx;
      this.limiter = ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -14; this.limiter.knee.value = 8; this.limiter.ratio.value = 6;
      this.limiter.attack.value = 0.004; this.limiter.release.value = 0.18;
      this.limiter.connect(ctx.destination);
    }
    return this.limiter;
  }

  detach(id) {
    const v = this.streams.get(id);
    if (!v) return;
    try { v.src.disconnect(); v.pan.disconnect(); v.g.disconnect(); v.el.srcObject = null; } catch (e) { /* gone */ }
    this.streams.delete(id);
  }

  static rms(an, buf) {
    an.getByteTimeDomainData(buf);
    let s = 0;
    for (let i = 0; i < buf.length; i += 4) { const v = (buf[i] - 128) / 128; s += v * v; }
    return Math.sqrt(s / (buf.length / 4));
  }

  // positions every voice
  update(camera, remotes, muted, hear = () => true) {
    this.n = (this.n || 0) + 1;
    if (this.track && this.on) { const want = !this.ptt || this.open; if (this.track.enabled !== want) this.track.enabled = want; }
    const ctx = this.ctx;
    if (!ctx) return;
    const L = ctx.listener, p = camera.position, f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    if (L.positionX) {
      L.positionX.value = p.x; L.positionY.value = p.y; L.positionZ.value = p.z;
      L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z;
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
    for (const [id, v] of this.streams) {
      const r = remotes.get(id);
      const at = r && r.remote && r.remote.headPos;
      if (at) {
        if (v.pan.positionX) { v.pan.positionX.value = at.x; v.pan.positionY.value = at.y - 0.3; v.pan.positionZ.value = at.z; }
        else v.pan.setPosition(at.x, at.y - 0.3, at.z);
      }
      v.g.gain.value = muted || !hear(id) ? 0 : VOICE_GAIN;
      // how loud they talk (for the speaker on their name)
      if (r && r.remote && (this.n & 1)) r.remote.speaking = r.remote.speaking * 0.7 + Voice.rms(v.an, v.buf) * 0.3 * 4;
    }
    if (this.on && this.meter && (!this.ptt || this.open)) this.level = this.level * 0.8 + Voice.rms(this.meter, this.meterBuf || (this.meterBuf = new Uint8Array(512))) * 0.8;
    else this.level = 0;
  }
}

export class Multiplayer {
  // o: { scene, people, audio, camera, getState(), onChat(id, text, remote), onPhoto(remote)
  constructor(o) {
    this.o = o;
    this.id = newId();
    this.peers = new Map();  // id -> { meta, link, remote }
    this.sendT = 0; this.ballT = 0;
    this.connected = false;
    this.host = true;
    this.voice = new Voice(o.audio);
    this.privacy = o.privacy;  // the player's settings (social.js)
    this.muted = new Set();  // players whose voice I do not hear
    this.blocked = new Set();  // players I blocked
    this.blockedBy = new Set();  // players who blocked me
    this.drivers = VEHICLES.map(() => null);  // who drives each shared vehicle (player id)
    this.vehTarget = null;  // where the host has the parked ones
    this.ctx = {
      scene: o.scene, people: o.people,
      vehicle: (i) => this.o.vehicles()[i],
      driverOf: (i) => this.drivers[i],
      holder: (i) => this.holder(i),
    };
  }

  // me: { name, look }. Resolves with the campus copy joined
  async connect(me) {
    const local = new URLSearchParams(location.search).get('net') === 'local';
    this.t = local ? new LocalTransport() : new SupabaseTransport(supabase());
    this.realName = me.name;
    this.me = { id: this.id, name: this.shownName(), look: me.look, p: this.privacy.direct ? 0 : 1, joined: Date.now() };
    this.t.onPeers = (list) => this.onPeers(list);
    this.t.onSignal = (from, m) => this.onSignal(from, m);
    // supabase can say no when it is busy (lots of people joining at once): try again a few times
    for (let tries = 0; ; tries++) {
      try { this.room = await this.t.join('pub', this.me); break; }
      catch (e) {
        if (tries >= 3 || String(e.message) === 'full') throw e;
        await new Promise((r) => setTimeout(r, 1000 + Math.random() * 2500));
      }
    }
    this.connected = true;
    addEventListener('pagehide', () => this.leave());
    return this.room;
  }

  leave() {
    for (const p of this.peers.values()) { if (p.link) p.link.close(); }
    if (this.t) this.t.leave();
    this.connected = false;
  }

  shownName() { return this.privacy.showName ? this.realName : 'Student'; }

  // A changed privacy setting
  setPrivacy(p) {
    const wasDirect = this.privacy.direct;
    this.privacy = p;
    this.voice.ptt = p.ptt;
    if (!this.connected) return;
    const meta = { name: this.shownName(), p: p.direct ? 0 : 1 };
    if (meta.name !== this.me.name || meta.p !== this.me.p) this.t.update(meta);
    if (wasDirect !== p.direct) for (const q of this.peers.values()) this.relink(q);
  }

  // closes a player's link
  relink(p) {
    if (p.link) p.link.close();
    p.link = null;
    p.micOn = undefined;
    this.voice.detach(p.id);
    // the newer id starts the new link at once
    p.waitSince = performance.now() - (this.id > p.id ? 5000 : 0);
  }

  // does this link go through the server (I or they chose Private)
  wantsRelay(p) { return !this.privacy.direct || !!(p.meta && p.meta.p); }

  // may this player and I talk (chat, voice, ride)
  allowed(id) { return !this.blocked.has(id) && !this.blockedBy.has(id); }

  get count() { let n = 1; for (const p of this.peers.values()) if (p.remote) n++; return n; }

  peer(id) {
    let p = this.peers.get(id);
    if (!p) { p = { id, meta: null, link: null, remote: null, waitSince: performance.now() }; this.peers.set(id, p); }
    return p;
  }

  link(p) {
    if (!p.link) {
      p.link = new PeerLink(this.id, p.id, this.t, {
        onMessage: (m, fast) => this.onMessage(p, m, fast),
        onTrack: (stream) => this.voice.attach(p.id, stream),
        onState: () => { p.micOn = undefined; },
      }, this.wantsRelay(p));
      if (this.blocked.has(p.id)) setTimeout(() => p.link && p.link.send({ k: 'block' }), 500);
    }
    return p.link;
  }

  onPeers(list) {
    const seen = new Set();
    for (const m of list) {
      if (!m || !m.id || m.id === this.id) continue;
      seen.add(m.id);
      const p = this.peer(m.id);
      p.meta = m;
      if (p.remote) p.remote.setMeta(m);
      else {
        p.remote = new RemotePlayer(m.id, m, this.ctx);
        if (this.connected && this.o.onJoin) this.o.onJoin(m.name);
      }
      // a player switched between Direct and Private
      if (p.link && p.link.relayOnly !== this.wantsRelay(p)) this.relink(p);
      // the newer id starts a direct link
      if (!p.link && (this.id > m.id || this.wantsRelay(p))) p.wantLink = true;     // made a few a second in update()
    }
    for (const [id, p] of this.peers) {
      if (!seen.has(id) && p.remote) { const name = p.meta && p.meta.name; this.drop(id); if (this.o.onLeave && name && !this.blocked.has(id)) this.o.onLeave(name); }
    }
    if (this.o.onCount) this.o.onCount(this.count);
  }

  drop(id) {
    const p = this.peers.get(id);
    if (!p) return;
    if (p.link) p.link.close();
    if (p.remote) p.remote.dispose();
    this.voice.detach(id);
    this.t.forget(id);
    this.peers.delete(id);
    this.muted.delete(id); this.blocked.delete(id); this.blockedBy.delete(id);
  }

  onSignal(from, m) {
    if (!m) return;
    const p = this.peer(from);
    if (m.k === 'desc') { if (!this.wantsRelay(p)) this.link(p).signal(m); }
    else if (m.k === 'reset') { p.resets = (p.resets || 0) + 1; this.relink(p); }  // they are making a fresh link
    else this.onMessage(p, m, false);
  }

  onMessage(p, m, fast) {
    if (!m || !m.k) return;
    const r = p.remote;
    switch (m.k) {
      case 's': if (r && Array.isArray(m.d)) r.receive(m.d); break;
      case 'b': if (p.id === this.hostId) this.takeBalls(m); break;
      case 'kick': this.takeKick(m); break;
      case 'chat': {
        if (!r || typeof m.text !== 'string' || !this.allowed(p.id) || this.privacy.chat === 'nobody') break;
        let t = hidePersonal(clean(m.text)).text;  // the sender's game hides these too
        if (this.privacy.filter) t = hideRude(t);
        if (t) { r.say(t); this.o.onChat(p.id, t, r); }
        break;
      }
      case 'photo': if (r && this.o.onPhoto) this.o.onPhoto(r); break;
      case 'horn': if (r && r.s && this.o.onHorn) this.o.onHorn(r); break;
      case 'block': if (!this.blockedBy.has(p.id)) { this.blockedBy.add(p.id); p.micOn = undefined; if (this.o.onBlockedBy) this.o.onBlockedBy(p.id); } break;
      case 'unblock': this.blockedBy.delete(p.id); p.micOn = undefined; break;
      default: break;
    }
  }

  // to everyone
  broadcast(m, fast = false) {
    const s = JSON.stringify(m);
    for (const p of this.peers.values()) {
      if (!p.link || !p.link.usable || !p.remote) continue;
      if (fast && p.link.relay && !p.link.open) continue;      // through the server: only via relayStates()
      p.link.send(s, fast);
    }
  }

  // positions for the players i can only reach through the server, inside the budget:
  // whoever has waited longest gets it, and near players count as waiting longer
  relayStates(dt, now) {
    const list = [];
    for (const p of this.peers.values()) if (p.link && p.remote && p.link.relay && !p.link.open) list.push(p);
    if (!list.length) { this.relayTokens = 0; return; }
    const perSec = Math.max(0.5, RELAY_ROOM_BUDGET / Math.max(1, this.count));
    this.relayTokens = Math.min(2, (this.relayTokens || 0) + perSec * dt);
    if (this.relayTokens < 1) return;
    const me = this.o.getPos();
    const score = (p) => {
      const st = p.remote.s, d = st ? Math.hypot(st[1] - me.x, st[3] - me.z) : 100;
      return (now - (p.relayAt || 0)) / (1 + d / 25);
    };
    list.sort((a, b) => score(b) - score(a));
    const msg = { k: 's', d: this.o.getState(now) };
    for (const p of list) {
      if (this.relayTokens < 1) break;
      this.relayTokens -= 1;
      p.relayAt = now;
      p.link.send(msg, true);
    }
  }

  async toggleVoice() {
    const on = await this.voice.toggle([...this.peers.values()].map((p) => p.link).filter(Boolean));
    for (const p of this.peers.values()) p.micOn = on ? true : undefined;
    this.micT = 0;
    return on;
  }

  // sends a chat message (personal details hidden)
  say(text) {
    const out = hidePersonal(clean(text));
    if (out.text) for (const p of this.peers.values()) if (p.link && p.link.usable && p.remote && this.allowed(p.id)) p.link.send({ k: 'chat', text: out.text });
    return out;
  }
  photo() { this.broadcast({ k: 'photo' }); }
  horn() { this.broadcast({ k: 'horn' }); }

  // --- mute and block ---
  toggleMute(id) { if (this.muted.has(id)) this.muted.delete(id); else this.muted.add(id); }

  toggleBlock(id) {
    const p = this.peers.get(id);
    if (!p) return;
    if (this.blocked.has(id)) {
      this.blocked.delete(id);
      if (p.link && p.link.usable) p.link.send({ k: 'unblock' });
    } else {
      this.blocked.add(id);
      if (p.link && p.link.usable) p.link.send({ k: 'block' });
      if (p.remote) p.remote.bubble.sprite.visible = false;
    }
    p.micOn = undefined;
    this.micT = 0;
  }

  // everyone else, for the players list
  list() {
    const me = this.o.getPos(), out = [];
    for (const p of this.peers.values()) {
      const r = p.remote, s = r && r.s;
      if (!r) continue;
      const hidden = s && (s[S.flags] | 0) & 1;
      out.push({
        id: p.id, name: (p.meta && p.meta.name) || 'Player', team: TEAM_COLOUR[s ? s[9] | 0 : 0],
        dist: !s ? 1e9 : hidden ? null : Math.hypot(s[1] - me.x, s[3] - me.z),
        muted: this.muted.has(p.id), blocked: this.blocked.has(p.id), talking: r.speaking > 0.08,
      });
    }
    return out.sort((a, b) => (a.blocked - b.blocked) || ((a.dist ?? 1e8) - (b.dist ?? 1e8)));
  }

  // --- balls ---
  // A ball this player kicked
  kicked(b) {
    if (!this.connected) return;
    b.kickedAt = performance.now();
    const i = this.o.physics.bodies.indexOf(b);
    if (i < 0) return;
    const r = (v) => Math.round(v * 1000) / 1000;
    this.broadcast({ k: 'kick', i, d: [r(b.pos.x), r(b.pos.y), r(b.pos.z), r(b.vel.x), r(b.vel.y), r(b.vel.z)] });
  }

  takeKick(m) {
    const b = this.o.physics.bodies[m.i];
    if (!b || !Array.isArray(m.d)) return;
    b.pos.set(m.d[0], m.d[1], m.d[2]); b.vel.set(m.d[3], m.d[4], m.d[5]); b.rest = 0;
    b.kickedAt = performance.now();
    b.target = null;
  }

  sendBalls() {
    const B = this.o.physics.bodies, d = [];
    const r = (v) => Math.round(v * 100) / 100;
    for (const b of B) d.push(r(b.pos.x), r(b.pos.y), r(b.pos.z), r(b.vel.x), r(b.vel.y), r(b.vel.z));
    // where the parked vehicles are
    let v;
    if ((this.vehN = (this.vehN || 0) + 1) % 4 === 0) v = this.o.vehicles().map((q, i) => [r(q.pos.x), r(q.pos.z), r(q.heading), i === CAMEL ? r(q.kneel) : 0]);
    this.broadcast({ k: 'b', t: Math.round(this.o.getTime() * 100) / 100, m: this.o.match.state, d, v }, true);
  }

  takeBalls(m) {
    const B = this.o.physics.bodies, d = m.d;
    if (!Array.isArray(d)) return;
    const now = performance.now();
    for (let i = 0; i < B.length && i * 6 + 5 < d.length; i++) {
      const j = i * 6;
      B[i].target = { x: d[j], y: d[j + 1], z: d[j + 2], vx: d[j + 3], vy: d[j + 4], vz: d[j + 5], at: now };
    }
    if (Array.isArray(m.m)) this.o.match.state = m.m;
    if (Array.isArray(m.v)) this.vehTarget = m.v;
    // one clock for the sky and the fest
    if (typeof m.t === 'number') {
      const diff = m.t - this.o.getTime();
      if (Math.abs(diff) > 4) this.o.setTime(m.t); else this.o.setTime(this.o.getTime() + diff * 0.05);
    }
  }

  // parked vehicles
  blendVehicles(dt) {
    if (this.host || !this.vehTarget) return;
    const k = 1 - Math.exp(-4 * dt);
    this.o.vehicles().forEach((v, i) => {
      const t = this.vehTarget[i];
      if (!t || this.drivers[i] || Math.abs(v.speed) > 0.3) return;
      const err = Math.hypot(v.pos.x - t[0], v.pos.z - t[1]);
      if (err < 0.01 && Math.abs(v.heading - t[2]) < 0.002) return;
      const snap = err > 3;
      v.pos.x += (t[0] - v.pos.x) * (snap ? 1 : k);
      v.pos.z += (t[1] - v.pos.z) * (snap ? 1 : k);
      v.heading += Math.atan2(Math.sin(t[2] - v.heading), Math.cos(t[2] - v.heading)) * (snap ? 1 : k);
      v.object.rotation.y = v.heading;
    });
  }

  // who drives each shared vehicle
  pickDrivers() {
    const best = this.best || (this.best = []);
    best.length = 0;
    const consider = (i, id, since) => {
      const b = best[i];
      if (!b || since < b.since - 0.01 || (Math.abs(since - b.since) <= 0.01 && id < b.id)) best[i] = { id, since };
    };
    const mine = this.o.myDrive();
    if (mine) consider(mine.i, this.id, mine.since);
    for (const p of this.peers.values()) {
      const s = p.remote && p.remote.s, i = RemotePlayer.driving(s);
      if (i >= 0) consider(i, p.id, typeof s[S.since] === 'number' ? s[S.since] : 0);
    }
    for (let i = 0; i < this.drivers.length; i++) this.drivers[i] = best[i] ? best[i].id : null;
    if (mine && this.drivers[mine.i] !== this.id && this.o.onBumped) {
      const p = this.peers.get(this.drivers[mine.i]);
      this.o.onBumped(mine.i, (p && p.meta && p.meta.name) || 'Someone');
    }
  }

  // the name of whoever drives vehicle i ('' if it is free or I drive it)
  driverName(i) {
    const id = this.drivers[i];
    if (!id || id === this.id) return '';
    const p = this.peers.get(id);
    return (p && p.meta && p.meta.name) || 'Someone';
  }

  // pulls the balls toward where the host has them (after this frame's own physics)
  blendBalls(dt) {
    if (this.host) return;
    const now = performance.now(), k = 1 - Math.exp(-7 * dt);
    for (const b of this.o.physics.bodies) {
      const t = b.target;
      if (!t || (b.kickedAt && now - b.kickedAt < 700)) continue;
      const age = Math.min(0.15, (now - t.at) / 1000);
      const x = t.x + t.vx * age, y = Math.max(b.r, t.y + t.vy * age), z = t.z + t.vz * age;
      const err = Math.hypot(b.pos.x - x, b.pos.y - y, b.pos.z - z);
      if (err < 0.02 && Math.hypot(t.vx, t.vz) < 0.05) continue;
      if (err > 4) { b.pos.set(x, y, z); b.vel.set(t.vx, t.vy, t.vz); }
      else {
        b.pos.x += (x - b.pos.x) * k; b.pos.y += (y - b.pos.y) * k; b.pos.z += (z - b.pos.z) * k;
        b.vel.x += (t.vx - b.vel.x) * k; b.vel.y += (t.vy - b.vel.y) * k; b.vel.z += (t.vz - b.vel.z) * k;
      }
      b.rest = 0;
    }
  }

  // --- riding together ---
  // who sits where
  passengers() {
    if (this.passFrame === this.frame && this.passList) return this.passList;
    const out = [];
    for (const p of this.peers.values()) {
      const s = p.remote && p.remote.s;
      if (s && (s[6] | 0) === MODE.ride) out.push({ id: p.id, i: s[S.ride] | 0, seat: s[S.seat] | 0 });
    }
    const mine = this.o.getRide();
    if (mine) out.push({ id: this.id, i: mine.i, seat: mine.seat });
    this.passFrame = this.frame;
    this.passList = out;
    return out;
  }

  // the object a passenger sits in
  holder(i) {
    const v = this.o.vehicles()[i];
    if (!v) return null;
    return i === CAMEL ? v.seat : v.object;
  }

  // A free passenger seat in the camel or an e-cart someone else is driving, within reach of (x, z)
  freeSeat(x, z) {
    let best = null, bd = 3.4;
    const V = this.o.vehicles();
    for (let i = 0; i < V.length; i++) {
      const v = V[i], driver = this.drivers[i], seats = seatsOf(i);
      if (seats.length < 2 || !driver || driver === this.id || !this.allowed(driver)) continue;
      if (Math.abs(v.speed) > (i === CAMEL ? 0.7 : 0.8)) continue;
      if (i === CAMEL && v.kneel > 0.05 && v.kneel < 0.95) continue;
      const d = Math.hypot(v.pos.x - x, v.pos.z - z);
      if (d >= bd) continue;
      const used = new Set(this.passengers().filter((q) => q.i === i).map((q) => q.seat));
      const seat = seats.findIndex((_, k) => k > 0 && !used.has(k));
      if (seat < 1) continue;
      bd = d;
      best = { owner: driver, i, seat, vehicle: v, name: this.driverName(i), free: seats.length - 1 - used.size };
    }
    return best;
  }

  // --- every frame ---
  update(dt, camera, muted, far = 1e9) {
    if (!this.connected) return;
    this.frame = (this.frame || 0) + 1;
    const now = performance.now();
    // the host: the player who has been in the room longest
    let host = this.me, hostOk = true;
    for (const p of this.peers.values()) {
      if (!p.meta || !p.remote || !p.link || !p.link.usable) continue;
      if (p.meta.joined < host.joined || (p.meta.joined === host.joined && p.id < host.id)) host = p.meta;
    }
    this.hostId = host.id;
    this.host = hostOk && host.id === this.id;
    this.pickDrivers();
    // my state, about 15 times a second
    this.sendT -= dt;
    if (this.sendT <= 0) {
      this.sendT = RATE;
      this.broadcast({ k: 's', d: this.o.getState(now) }, true);
    }
    this.relayStates(dt, now);
    if (this.host && (this.ballT -= dt) <= 0) { this.ballT = BALL_RATE; this.sendBalls(); }
    // links and the others
    this.linkTokens = Math.min(LINKS_PER_SEC, (this.linkTokens ?? LINKS_PER_SEC) + LINKS_PER_SEC * dt);
    for (const p of this.peers.values()) {
      if (!p.link && p.remote && now - p.waitSince > 4000) p.wantLink = true;  // the other side has not started it
      if (!p.link && p.wantLink && (this.linkTokens >= 1 || this.wantsRelay(p))) {
        if (!this.wantsRelay(p)) this.linkTokens -= 1;
        p.wantLink = false;
        this.link(p);
      }
      // a direct link that has not opened after 12 s (or failed)
      const l = p.link;
      if (l && l.pc && !l.open && (l.failed || now - l.started > 12000) && (p.resets || 0) < 2) {
        p.resets = (p.resets || 0) + 1;
        this.t.send(p.id, { k: 'reset' });
        this.relink(p);
      }
      if (p.link) p.link.check(now);
      if (p.remote) p.remote.blocked = !this.allowed(p.id);
      if (p.remote) p.remote.update(dt, now, camera.position, far);
    }
    this.voice.update(camera, this.peers, muted, (id) => this.privacy.voice !== 'nobody' && !this.muted.has(id) && this.allowed(id));
    // my voice goes only to players near me (no point sending it across the campus)
    if (this.voice.on && (this.micT = (this.micT || 0) - dt) <= 0) {
      this.micT = 1;
      const me = this.o.getPos();
      for (const p of this.peers.values()) {
        const s = p.remote && p.remote.s;
        if (!p.link || !p.link.open || !s) continue;
        const near = Math.hypot(s[1] - me.x, s[3] - me.z) < 35 && this.allowed(p.id);
        if (near !== p.micOn) { p.micOn = near; p.link.setMic(near ? this.voice.track : null, this.voice.stream); }
      }
    }
  }

  // circles the local player and vehicles bump into
  circles() {
    const out = [];
    for (const p of this.peers.values()) if (p.remote) p.remote.circles(out);
    return out;
  }

  // where everyone is (for keeping the balls moving near any player)
  positions(out) {
    for (const p of this.peers.values()) { const s = p.remote && p.remote.s; if (s) out.push({ x: s[1], z: s[3] }); }
    return out;
  }

  // the others on the maps
  mapThings() {
    const out = [];
    for (const p of this.peers.values()) {
      const r = p.remote, s = r && r.s;
      if (!s || ((s[S.flags] | 0) & 1) || this.blocked.has(p.id)) continue;  // they chose to stay off the map
      const pos = r.headPos;
      if (!pos) continue;
      const col = TEAM_COLOUR[s[9] | 0];
      out.push({ x: pos.x, z: pos.z, c: col ? '#' + col.toString(16).padStart(6, '0') : '#62d8ff', label: (p.meta && p.meta.name) || '', player: true });
    }
    return out;
  }
}

// A chat message as it may be shown
export function clean(text) {
  return String(text || '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}
