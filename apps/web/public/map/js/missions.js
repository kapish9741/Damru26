// fest missions
import * as THREE from 'three';
import { REG_DESK, DHOL, STAGE_FRONT } from './layout.js';

const $ = (id) => document.getElementById(id);
const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

// A tall soft column of light that marks where to go
function beacon(colour) {
  const g = new THREE.CylinderGeometry(1.2, 1.2, 60, 20, 1, true);
  g.translate(0, 30, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 8, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: colour, toneMapped: false }));
  ring.position.y = 0.15;
  const grp = new THREE.Group();
  grp.add(m, ring);
  grp.userData.noExport = true;
  return grp;
}

export class Missions {
  constructor(scene, hud, fest, audio) {
    this.hud = hud; this.fest = fest; this.audio = audio;
    this.step = 0;
    this.got = 0;
    this.timer = 0;
    this.concert = 0.25;  // 0.25 = DJ warm-up, 1 = the concert
    this.done = false;
    this.marker = beacon(0xffb030);
    scene.add(this.marker);
    this.el = { box: $('mission'), step: $('mstep'), text: $('mtext'), timer: $('mtimer') };
    this.show();
  }

  target() {
    if (this.step === 0) return { x: REG_DESK[0], z: REG_DESK[1] };
    if (this.step === 1) { const p = this.fest.passes.find((q) => !q.got); return p ? { x: p.x, z: p.z } : null; }
    if (this.step === 2) return { x: DHOL[0], z: DHOL[1] };
    if (this.step === 3 || this.step === 4) return { x: STAGE_FRONT[0], z: STAGE_FRONT[1] };
    return null;
  }

  show() {
    const total = this.fest.passes.length;
    const texts = [
      'Pick up your Damru wristband at the desk just inside Gate 2.',
      `Collect the Damru passes at the glowing stalls on the food & game street (${this.got}/${total}).`,
      'Join the dhol circle at the way into the north ground.',
      'Get to the front of the main stage before Navjot Ahuja comes on!',
      'Navjot Ahuja is on stage. Get to the front!',
      "You made it to Navjot Ahuja's concert at Damru '26. Enjoy the show!",
    ];
    this.el.step.textContent = this.step < 5 ? `${Math.min(this.step + 1, 4)} / 4` : 'DONE';
    this.el.text.textContent = texts[this.step];
    this.el.timer.hidden = this.step !== 3;
  }

  update(dt, pos, mode) {
    const t = this.target();
    this.marker.visible = !!t;
    if (t) {
      this.marker.position.set(t.x, 0, t.z);
      this.marker.children[1].scale.setScalar(1 + 0.15 * Math.sin(performance.now() / 300));
    }
    const near = (p, r) => p && Math.hypot(pos.x - p.x, pos.z - p.z) < r;
    if (this.step === 0 && near(t, 3.2)) {
      this.step = 1;
      for (const p of this.fest.passes) p.mesh.visible = true;
      this.hud.banner('WRISTBAND ON', "Welcome to Damru '26", 'Four stalls are holding Damru passes for you. Look for the gold cards spinning on their counters.');
      this.audio.chime();
      this.show();
    } else if (this.step === 1) {
      for (const p of this.fest.passes) {
        if (!p.got && near(p, 2.8)) {
          p.got = true; p.mesh.visible = false; this.got++;
          this.audio.chime();
          this.hud.toast(`Damru pass from ${p.name}! (${this.got}/${this.fest.passes.length})`, 3);
          this.show();
        }
      }
      if (this.got >= this.fest.passes.length) {
        this.step = 2;
        this.hud.banner('ALL PASSES COLLECTED', 'Follow the dhol', 'You can hear the dhol from the north ground. Join the circle before Navjot Ahuja\'s concert.');
        this.show();
      }
    } else if (this.step === 2 && near(t, 7)) {
      this.step = 3;
      this.timer = 120;
      this.hud.banner('DHOL CIRCLE', 'Navjot Ahuja is on in 2 minutes', 'Head down the aisle through the crowd to the front of the main stage. The music gets clearer as you get closer.');
      this.audio.chime();
      this.show();
    } else if (this.step === 3) {
      this.timer -= dt;
      this.el.timer.textContent = fmt(Math.max(0, this.timer));
      if (near(t, 5)) { this.finish(true); }
      else if (this.timer <= 0) { this.step = 4; this.concert = 1; this.hud.banner('YOU ARE LATE', 'Navjot Ahuja is on stage', 'Hurry to the front of the stage!'); this.show(); }
    } else if (this.step === 4 && near(t, 5)) {
      this.finish(false);
    }
    // the concert lights and music follow the story
    const want = this.step >= 4 ? 1 : 0.25;
    this.concert += (want - this.concert) * Math.min(1, dt * 0.8);
  }

  finish(onTime) {
    this.step = 5;
    this.concert = Math.max(this.concert, 0.5);
    this.done = true;
    this.hud.banner(onTime ? 'MADE IT!' : 'MADE IT (A LITTLE LATE)', "Navjot Ahuja · live at Damru '26", 'Fireworks over the north ground and the whole campus at the stage. Stay for the show, or ride the camel round the campus.', 9);
    this.audio.chime();
    this.show();
  }

  // markers for the mini-map
  markers() {
    const out = [];
    const t = this.target();
    if (t) out.push({ x: t.x, z: t.z, c: '#ffb030', label: 'Mission', star: true });
    return out;
  }
}
