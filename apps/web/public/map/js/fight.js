// Balloon Fight (bubble bump): students inside giant see-through balloons, only their legs
// sticking out, run at each other in the ring of inflatable tubes on the middle ground and bump
// each other over. Walk up to the arch and press E to get into a balloon yourself: you have 60
// seconds to knock down as many as you can. Run (Shift) into someone to knock them over; get hit
// by someone running and you go over instead. The big Damru balloon floats over the ring.
import * as THREE from 'three';
import { quadGeo } from './builder.js';
import { canvasMaterial } from './materials.js';
import { BALLOON_GAME } from './layout.js';

const PI = Math.PI;
const BR = 0.85, BY = 1.05;                  // balloon radius and the height of its centre on a person
const KNOCK = 2.6;                           // closing speed (m/s) that knocks someone over
const BANDS = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xff4f9a, 0xff7a1a];
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** ctx: the world builder context ({ B, C, M, solo, foot, R, signMaterial }); dyn: group for moving parts. */
export function buildBalloonFight(ctx, dyn, quality) {
  const { B, C, M, solo, foot, R, signMaterial } = ctx;
  const G = BALLOON_GAME;
  const x0 = G.x - G.w / 2, x1 = G.x + G.w / 2, z0 = G.z - G.d / 2, z1 = G.z + G.d / 2;
  const gate = 3.2;                           // half the width of the way in (west side)
  const std = (o) => new THREE.MeshStandardMaterial(o);
  M.inflRed = std({ color: 0xd8262f, roughness: 0.35 });
  M.inflYellow = std({ color: 0xffc21a, roughness: 0.35 });
  M.inflBlue = std({ color: 0x1e7fd8, roughness: 0.35 });
  M.fightMat = std({ color: 0x3a8f4a, roughness: 0.9 });

  // ---- the ring: soft green mat, inflatable tubes, round posts at the corners
  B.add('fightMat', new THREE.PlaneGeometry(G.w, G.d).rotateX(-PI / 2), G.x, 0.025, G.z);
  const tube = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2)), yaw = Math.atan2(bx - ax, bz - az);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, g = new THREE.CylinderGeometry(0.36, 0.36, len / n - 0.04, 12);
      g.rotateX(PI / 2);
      B.add(k % 2 ? 'inflYellow' : 'inflRed', g, ax + (bx - ax) * t, 0.38, az + (bz - az) * t, yaw);
    }
    C.rect(Math.min(ax, bx) - 0.36, Math.min(az, bz) - 0.36, Math.max(ax, bx) + 0.36, Math.max(az, bz) + 0.36, 0.75);
  };
  tube(x0, z0, x1, z0); tube(x0, z1, x1, z1); tube(x1, z0, x1, z1);
  tube(x0, z0, x0, G.z - gate); tube(x0, G.z + gate, x0, z1);
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    B.add('inflBlue', new THREE.CylinderGeometry(0.55, 0.6, 1.3, 14), x, 0.65, z);
    B.add('inflYellow', new THREE.SphereGeometry(0.55, 14, 10), x, 1.35, z);
  }
  // ---- the inflatable arch over the way in, with the name on top (both sides)
  {
    const h = 4.0, r = gate + 0.5;
    for (const s of [-1, 1]) {
      B.add('inflRed', new THREE.CylinderGeometry(0.62, 0.7, h, 14), x0, h / 2, G.z + s * r);
      for (let y = 0.6; y < h; y += 1.0) B.add('inflYellow', new THREE.TorusGeometry(0.66, 0.1, 6, 18).rotateX(PI / 2), x0, y, G.z + s * r);
      C.circle(x0, G.z + s * r, 0.7);
    }
    const arc = new THREE.TorusGeometry(r, 0.62, 12, 30, PI);
    arc.rotateY(PI / 2);
    B.add('inflRed', arc, x0, h, G.z);
    const sign = signMaterial('BALLOON FIGHT', { w: 1024, h: 220, bg: '#7d1a22', fg: '#ffd27a', font: 'bold 124px "Avenir Next", Arial', emissive: 0.9, border: '#ffc21a' });
    solo(sign, quadGeo(6.4, 1.38), x0 - 0.72, h + r + 0.25, G.z, -PI / 2, false);
    solo(sign, quadGeo(6.4, 1.38), x0 + 0.72, h + r + 0.25, G.z, PI / 2, false);
    B.box('inflYellow', 0.5, 1.6, 6.8, x0, h + r + 0.25, G.z);
    // a rack of spare balloons beside the arch
    for (let k = 0; k < 3; k++) B.add('inflBlue', new THREE.SphereGeometry(BR, 18, 12), x0 - 2.2, BR, G.z + gate + 2.4 + k * 1.8);
  }
  foot(x0, z0, x1, z1, '#d9487a', 'court');

  // ---- the big Damru balloon floating over the ring, held by three ropes
  const bigMat = canvasMaterial(1024, 512, (g, w, h) => {
    const cols = ['#7d1a22', '#ffb030', '#d93b5a', '#ffb030', '#1e7fd8', '#ffb030'];
    for (let k = 0; k < 12; k++) { g.fillStyle = cols[k % cols.length]; g.fillRect(k * w / 12, 0, w / 12 + 1, h); }
    g.fillStyle = '#7d1a22'; g.fillRect(0, h * 0.42, w, h * 0.16);
    g.fillStyle = '#ffd27a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 62px "Avenir Next", Arial';
    for (const u of [0.125, 0.375, 0.625, 0.875]) g.fillText("DAMRU '26", w * u, h * 0.5);
  }, { emissive: 0.35 });
  bigMat.side = THREE.FrontSide;
  const big = new THREE.Mesh(new THREE.SphereGeometry(3.4, 32, 20), bigMat);
  big.scale.set(1, 1.12, 1);
  big.userData.noExport = true;
  const bigY = 17;
  big.position.set(G.x, bigY, G.z);
  dyn.add(big);
  const anchors = [[x0 + 1.5, z0 + 1.5], [x1 - 1.5, z0 + 1.5], [x1 - 1.5, z1 - 1.5]];
  for (const [x, z] of anchors) B.add('darkMetal', new THREE.CylinderGeometry(0.18, 0.25, 0.5, 8), x, 0.25, z);
  const ropeGeo = new THREE.BufferGeometry();
  ropeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(anchors.length * 6), 3));
  const ropes = new THREE.LineSegments(ropeGeo, new THREE.LineBasicMaterial({ color: 0xdedede }));
  ropes.frustumCulled = false; ropes.userData.noExport = true;
  dyn.add(ropes);

  // ---- the balloon a person wears: clear body, coloured cap and band, lit a little for the night
  const bodyGeo = new THREE.SphereGeometry(BR, 28, 18);
  const capGeo = new THREE.SphereGeometry(BR + 0.006, 28, 8, 0, PI * 2, 0, 0.62);
  const bandGeo = new THREE.TorusGeometry(BR + 0.01, 0.045, 8, 48).rotateX(PI / 2);
  const clear = new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, depthWrite: false, emissive: 0x9fc8ff, emissiveIntensity: 0.08 });
  function balloon(colour) {
    const g = new THREE.Group();
    const tint = new THREE.MeshStandardMaterial({ color: colour, transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false, emissive: colour, emissiveIntensity: 0.25 });
    const band = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.4, emissive: colour, emissiveIntensity: 0.3 });
    const body = new THREE.Mesh(bodyGeo, clear); body.renderOrder = 2;
    const cap = new THREE.Mesh(capGeo, tint); cap.renderOrder = 3;
    const ring = new THREE.Mesh(bandGeo, band);
    g.add(body, cap, ring);
    g.traverse((o) => { o.userData.noExport = true; o.castShadow = false; });
    return g;
  }

  // ---- shared state
  const state = { mode: 'idle', t: 0, score: 0, end: 0, best: parseFloat(store.get('rcr.fightBest')) || 0 };
  const fighters = [];
  let hud = null, audio = null, el = null, player = null, people = null;
  const you = { suited: false, down: 0, up: 0, inv: 0, vx: 0, vz: 0, px: 0, pz: 0, last: null, tilt: null, axis: new THREE.Vector3(1, 0, 0), ang: 0, wrap: null, saved: null };
  const meBody = { x: 0, z: 0, vx: 0, vz: 0, down: false, inv: 0, kind: 'you' };
  const isDown = (v) => v.down === true || v.mode === 'down' || v.mode === 'up';
  const inside = (x, z, pad = 0) => x > x0 + pad && x < x1 - pad && z > z0 + pad && z < z1 - pad;
  const nearArch = (x, z) => Math.hypot(x - x0, z - G.z) < 4.2;
  const fmt = (s) => { s = Math.max(0, s); return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
  const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  function show(on) {
    if (!el) return;
    el.hidden = !on;
    if (on) {
      el.querySelector('.b-time').textContent = fmt(G.secs - state.t);
      el.querySelector('.b-info').textContent = `Knock-downs: ${state.score}${state.best ? ` · best ${state.best}` : ''}`;
    }
  }

  /** Tilt a fighter's balloon (and the person in it) over by ang around a level axis through the balloon. */
  function setTilt(tiltG, axis, ang) {
    tiltG.quaternion.setFromAxisAngle(axis, ang);
    tiltG.position.y = BY - (BY - BR) * Math.min(1, ang / (PI / 2));
  }

  function spawnFighters() {
    const n = quality === 'low' ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const p = i % 2 ? people.woman(3 + i, 1.62) : people.man(2 + i, 1.72);
      const rig = new THREE.Group(), tiltG = new THREE.Group();
      tiltG.position.y = BY;
      p.object.position.set(0, -BY, 0);
      tiltG.add(p.object, balloon(BANDS[i % BANDS.length]));
      rig.add(tiltG);
      rig.userData.noExport = true;
      const x = G.x + (R() - 0.5) * (G.w - 6), z = G.z + (R() - 0.5) * (G.d - 6);
      rig.position.set(x, 0, z);
      dyn.add(rig);
      fighters.push({ p, rig, tiltG, x, z, vx: 0, vz: 0, heading: R() * PI * 2, mode: 'roam', t: R() * 2, tx: x, tz: z, inv: 0, ang: 0, axis: new THREE.Vector3(1, 0, 0), victim: null, aggro: 0.18 + R() * 0.2 });
    }
  }

  function knockDown(f, nx, nz, speed) {
    f.mode = 'down'; f.t = 1.7; f.ang = 0;
    f.vx = nx * speed; f.vz = nz * speed;
    // fall over away from the hit: the top of the balloon goes along (nx, nz)
    f.axis.set(nz, 0, -nx).normalize();
  }

  // ---- the player's balloon
  function suitUp() {
    if (you.suited || !player) return;
    you.suited = true; you.down = 0; you.up = 0; you.inv = 1; you.vx = you.vz = 0; you.last = null;
    // put the player's body in a tilt group with a balloon round it
    const holder = player.object, model = player.model;
    you.saved = { pos: model.position.clone() };
    const tiltG = new THREE.Group();
    tiltG.position.y = BY;
    holder.add(tiltG);
    tiltG.add(model);
    model.position.y -= BY;
    const b = balloon(0xffb030);
    tiltG.add(b);
    you.tilt = tiltG; you.wrap = b;
    // step in through the arch to just inside the ring, facing the others
    if (!inside(holder.position.x, holder.position.z, 0.8)) holder.position.set(x0 + 1.8, 0, clamp(holder.position.z, G.z - gate + 1, G.z + gate - 1));
    you.last = null;
    state.mode = 'on'; state.t = 0; state.score = 0; state.end = 0;
    show(true);
    if (hud) hud.banner('BALLOON FIGHT', 'You are in the balloon!', `Hold Shift and run into the others to knock them over. Watch out — they will charge at you too. ${G.secs} seconds, go!`, 5);
    if (audio) audio.beep(660);
  }

  function suitOff() {
    if (!you.suited) return;
    const holder = player.object, model = player.model;
    holder.add(model);
    model.position.copy(you.saved.pos);
    holder.remove(you.tilt);
    you.tilt = null; you.wrap = null; you.suited = false; you.down = 0; you.up = 0;
  }

  function finish(why) {
    state.mode = 'done'; state.end = 0;
    const best = state.score > state.best;
    if (best) { state.best = state.score; store.set('rcr.fightBest', String(state.score)); }
    suitOff();
    if (hud) {
      if (why === 'left') hud.banner('BALLOON FIGHT', `You left the ring · ${state.score} knock-down${state.score === 1 ? '' : 's'}`, 'Walk back to the arch and press E to play again.', 5);
      else if (why === 'quit') hud.banner('BALLOON FIGHT', `Balloon off · ${state.score} knock-down${state.score === 1 ? '' : 's'}`, 'Press E at the arch to play again.', 4);
      else hud.banner('TIME UP', `${state.score} knock-down${state.score === 1 ? '' : 's'}`, best ? 'A new best! Press E at the arch to play again.' : `Your best is ${state.best}. Press E at the arch to play again.`, 6);
    }
    if (audio) audio.chime();
  }

  // bumps between two bodies: a / b are {x, z, vx, vz, down, inv, kind}; returns 'a' or 'b' when one goes over
  function bump(a, b) {
    let dx = b.x - a.x, dz = b.z - a.z;
    let d = Math.hypot(dx, dz);
    if (d >= BR * 2 || d < 1e-4) return null;
    const nx = dx / d, nz = dz / d, over = BR * 2 - d;
    a.x -= nx * over / 2; a.z -= nz * over / 2;
    b.x += nx * over / 2; b.z += nz * over / 2;
    const ca = a.vx * nx + a.vz * nz, cb = -(b.vx * nx + b.vz * nz), closing = ca + cb;
    if (closing <= 0.2) return null;
    if (audio && audio.boing) audio.boing(Math.min(1, closing / 5));
    if (closing > KNOCK && !a.down && !b.down) {
      // whoever came in harder knocks the other over
      if (ca >= cb && b.inv <= 0) { b.hit = [nx, nz, 2.2 + closing * 0.55]; a.vx -= nx * ca * 0.6; a.vz -= nz * ca * 0.6; return 'b'; }
      if (cb > ca && a.inv <= 0) { a.hit = [-nx, -nz, 2.2 + closing * 0.55]; b.vx += nx * cb * 0.6; b.vz += nz * cb * 0.6; return 'a'; }
    }
    // a soft bounce
    const j = closing * 0.9;
    a.vx -= nx * j / 2; a.vz -= nz * j / 2;
    b.vx += nx * j / 2; b.vz += nz * j / 2;
    return null;
  }

  function stepFighter(f, dt, target) {
    f.inv -= dt;
    if (f.mode === 'down') {
      f.ang = Math.min(PI / 2, f.ang + dt * 7);
      f.t -= dt;
      if (f.t <= 0) { f.mode = 'up'; f.t = 0.6; }
    } else if (f.mode === 'up') {
      f.ang = Math.max(0, f.ang - dt * (PI / 2) / 0.6);
      f.t -= dt;
      if (f.t <= 0) { f.mode = 'roam'; f.ang = 0; f.inv = 1.2; f.t = 1 + R() * 2; }
    } else {
      f.t -= dt;
      let speed = 1.3;
      if (f.mode === 'charge') {
        const v = f.victim;
        if (!v || isDown(v) || f.t <= 0) { f.mode = 'roam'; f.t = 1.5 + R() * 2.5; }
        else { f.tx = v.x; f.tz = v.z; speed = 3.7; }
      }
      if (f.mode === 'roam') {
        if (f.t <= 0 || Math.hypot(f.tx - f.x, f.tz - f.z) < 1) {
          f.tx = x0 + 2 + R() * (G.w - 4); f.tz = z0 + 2 + R() * (G.d - 4); f.t = 2 + R() * 3;
          // now and then pick someone to charge at: the player when in a balloon, or another fighter
          if (R() < f.aggro * 3) {
            const pool = target && !isDown(target) ? [target, target, ...fighters.filter((o) => o !== f && o.mode === 'roam')] : fighters.filter((o) => o !== f && o.mode === 'roam');
            if (pool.length) { f.victim = pool[Math.floor(R() * pool.length)]; f.mode = 'charge'; f.t = 2.4; }
          }
        }
      }
      const dx = f.tx - f.x, dz = f.tz - f.z, l = Math.hypot(dx, dz) || 1;
      const k = Math.min(1, dt * 3.5);
      f.vx += (dx / l * speed - f.vx) * k; f.vz += (dz / l * speed - f.vz) * k;
    }
    if (f.mode === 'down' || f.mode === 'up') { const k = Math.max(0, 1 - dt * 2.6); f.vx *= k; f.vz *= k; }
    f.x += f.vx * dt; f.z += f.vz * dt;
    // stay inside the tubes
    const m = BR + 0.4;
    if (f.x < x0 + m) { f.x = x0 + m; f.vx = Math.abs(f.vx) * 0.5; }
    if (f.x > x1 - m) { f.x = x1 - m; f.vx = -Math.abs(f.vx) * 0.5; }
    if (f.z < z0 + m) { f.z = z0 + m; f.vz = Math.abs(f.vz) * 0.5; }
    if (f.z > z1 - m) { f.z = z1 - m; f.vz = -Math.abs(f.vz) * 0.5; }
  }

  return {
    centre: { x: G.x, z: G.z },
    get suited() { return you.suited; },
    /** True while the player is knocked over (no walking). */
    locked() { return you.suited && (you.down > 0 || you.up > 0); },
    attach(h, a, ppl, pl) {
      hud = h; audio = a; people = ppl; player = pl;
      el = document.createElement('div');
      el.id = 'bgame'; el.hidden = true;
      el.innerHTML = '<div class="b-tag">BALLOON FIGHT</div><div class="b-time">1:00.0</div><div class="b-info"></div>';
      (document.getElementById('hud') || document.body).appendChild(el);
      spawnFighters();
    },
    /** Nearest fighter still standing (used by the tests). */
    _nearest(pos) { let best = null, bd = 1e9; for (const f of fighters) { if (isDown(f)) continue; const d = Math.hypot(f.x - pos.x, f.z - pos.z); if (d < bd) { bd = d; best = f; } } return best; },
    /** What E does here, if anything: { label, act } */
    interaction(pos, mode) {
      if (mode !== 'foot') return null;
      if (!you.suited && (nearArch(pos.x, pos.z) || inside(pos.x, pos.z, 0.5))) return { label: 'to get in a balloon and fight', act: suitUp };
      if (you.suited && !you.down && !you.up && nearArch(pos.x, pos.z)) return { label: 'to take the balloon off', act: () => finish('quit') };
      return null;
    },
    /** Drawing every frame. */
    animate(t, dt, camPos) {
      big.position.y = bigY + Math.sin(t * 0.5) * 0.4;
      big.rotation.y = t * 0.05;
      const ra = ropeGeo.attributes.position.array;
      anchors.forEach(([x, z], k) => {
        const a = (k / anchors.length) * PI * 2 + PI / 6;
        ra.set([x, 0.5, z, G.x + Math.cos(a) * 1.4, big.position.y - 3.6, G.z + Math.sin(a) * 1.4], k * 6);
      });
      ropeGeo.attributes.position.needsUpdate = true;
      const far = camPos && Math.hypot(camPos.x - G.x, camPos.z - G.z) > 140;
      for (const f of fighters) {
        f.rig.position.set(f.x, 0, f.z);
        const sp = Math.hypot(f.vx, f.vz);
        if (f.mode === 'down' || f.mode === 'up') f.p.play('Idle', 0.2);
        else {
          if (sp > 0.3) f.heading = Math.atan2(f.vx, f.vz);
          f.p.locomote(sp);
        }
        f.rig.rotation.y = f.heading;
        // the fall axis is in world space; turn it into the rig's frame
        _q.setFromAxisAngle(UP, -f.heading);
        setTilt(f.tiltG, _v.copy(f.axis).applyQuaternion(_q), f.ang);
        if (!far) f.p.update(dt);
      }
      if (you.tilt) {
        _q.setFromAxisAngle(UP, -player.object.rotation.y);
        setTilt(you.tilt, _v.copy(you.axis).applyQuaternion(_q), you.ang);
      }
    },
    /** The rules, every frame while playing: pos is the player, mode 'foot' | 'camel' | 'cart'. */
    play(dt, pos, mode) {
      if (!people) return;
      const P = player.object.position;
      // the player as a body in the ring
      let me = null;
      if (you.suited) {
        if (you.last) { you.px = (P.x - you.last.x) / Math.max(dt, 1e-3); you.pz = (P.z - you.last.z) / Math.max(dt, 1e-3); }
        you.inv -= dt;
        if (you.down > 0) {
          you.ang = Math.min(PI / 2, you.ang + dt * 7);
          you.down -= dt;
          if (you.down <= 0) you.up = 0.6;
        } else if (you.up > 0) {
          you.ang = Math.max(0, you.ang - dt * (PI / 2) / 0.6);
          you.up -= dt;
          if (you.up <= 0) { you.ang = 0; you.inv = 1.2; }
        }
        // sliding after a hit, bounces
        P.x += you.vx * dt; P.z += you.vz * dt;
        const k = Math.max(0, 1 - dt * 3); you.vx *= k; you.vz *= k;
        me = meBody;
        me.x = P.x; me.z = P.z; me.vx = you.px + you.vx; me.vz = you.pz + you.vz;
        me.down = you.down > 0 || you.up > 0; me.inv = you.inv; me.hit = null;
        me.v0x = me.vx; me.v0z = me.vz;
      }
      for (const f of fighters) stepFighter(f, dt, me && state.mode === 'on' ? me : null);
      // bumps
      const bodies = fighters.map((f) => ({ f, x: f.x, z: f.z, vx: f.vx, vz: f.vz, down: f.mode === 'down' || f.mode === 'up', inv: f.inv, kind: 'npc' }));
      if (me) bodies.push(me);
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], b = bodies[j];
          const r = bump(a, b);
          if (!r) continue;
          const victim = r === 'a' ? a : b, hitter = r === 'a' ? b : a;
          const [nx, nz, sp] = victim.hit;
          if (victim.kind === 'you') {
            you.down = 1.5; you.ang = 0; you.vx = nx * sp; you.vz = nz * sp;
            you.axis.set(nz, 0, -nx).normalize();
            if (hud) hud.toast('Bump! You went over', 1.6);
          } else {
            knockDown(victim.f, nx, nz, sp);
            victim.down = true;
            if (hitter.kind === 'you' && state.mode === 'on') {
              state.score++;
              if (hud) hud.toast(`Knock-down! ${state.score}`, 1.4);
              if (audio) audio.beep(990);
            }
          }
        }
      }
      for (const b of bodies) {
        if (b.kind === 'npc') { b.f.x = b.x; b.f.z = b.z; if (b.f.mode !== 'down') { b.f.vx = b.vx; b.f.vz = b.vz; } }
        else if (you.suited) {
          P.x = b.x; P.z = b.z;
          if (!(you.down > 0)) { you.vx += b.vx - b.v0x; you.vz += b.vz - b.v0z; }
          C.resolve(P, BR);
        }
      }
      if (you.suited) you.last = { x: P.x, z: P.z };
      // the clock
      if (state.mode === 'on') {
        state.t += dt;
        show(true);
        if (!inside(P.x, P.z, -1.0)) finish('left');
        else if (state.t >= G.secs) finish('time');
      } else if (state.mode === 'done') {
        state.end += dt;
        if (state.end > 4) { show(false); state.mode = 'idle'; }
      }
    },
  };
}
