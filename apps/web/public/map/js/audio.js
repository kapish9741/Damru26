// Sound. Three recorded loops (made by tools/render_audio.py):
//   campus_night - a soft breeze and crickets, everywhere
//   khat_instrumental - the instrumental of Navjot Ahuja's "Khat", from the main stage; it fades and gets
//                  muffled with distance, so it is only heard round the fest (it replaced the "Damru Nights"
//                  loop, fest_music); the dhol troupe's loop (dhol_loop) is no longer played, so nothing
//                  else plays over it
// plus the e-cart motor, fireworks, and the small game sounds (chime, blip, balloon bounces).
import { bytes } from './assets.js';
import { clamp } from './util.js';

// each loop file has PAD seconds of wrap-around before and after the loop itself
const PAD = 0.5;
const LOOPS = { campus_night: 30, fest_music: 16 * 4 * 60 / 92, dhol_loop: 4 * 4 * 60 / 92 };

export class GameAudio {
  constructor() {
    this.raw = {};
    this.ready = false;
    // the game opens silent (the site opens on it); the Sound button (or N) turns it on
    this.muted = true;
    this.loading = Promise.all(['campus_night', 'khat_instrumental', 'cartmotor'].map((n) =>
      bytes(`assets/audio/${n}.mp3`).then((b) => { this.raw[n] = b; }).catch(() => {})));
  }

  /** Must run inside a user gesture (the Start button). */
  async start() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    this.master.connect(comp); comp.connect(ctx.destination);
    await this.loading;
    const buf = {};
    for (const [n, b] of Object.entries(this.raw)) {
      try { buf[n] = await ctx.decodeAudioData(b.slice(0)); } catch (e) { /* skip */ }
    }
    /** A looping source → (filter) → gain → master. */
    const loop = (name, gain, filter = null) => {
      const b = buf[name];
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      g.gain.value = gain;
      let head = g;
      if (filter) { filter.connect(g); head = filter; }
      if (b) {
        src.buffer = b;
        src.loop = true;
        if (LOOPS[name]) {
          src.loopStart = PAD; src.loopEnd = PAD + LOOPS[name];
          src.start(0, PAD);
        } else {
          src.loopStart = 0.08; src.loopEnd = b.duration - 0.08;
          src.start(0, 0.08);
        }
        src.connect(head);
      }
      g.connect(this.master);
      return { src, g, filter };
    };
    this.amb = loop('campus_night', 0.55);
    const mf = ctx.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 900; mf.Q.value = 0.4;
    this.music = loop('khat_instrumental', 0, mf);
    this.dhol = loop('dhol_loop', 0);   // not loaded: silent (kept so nothing else changes)
    this.motor = loop('cartmotor', 0);
    // a short noise buffer for fireworks and pops
    const n = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = n;
    this.ready = true;
    if (ctx.state === 'suspended') ctx.resume();
  }

  /** While the real song (Khat) plays on the stage card it is the stage's music, so the stage loop goes quiet. */
  setSong(on) { this.songOn = on; }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }

  /** A soft three-note bell: a new place, a pass, a finish. */
  chime() {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [[880, 0], [1318.5, 0.12], [1760, 0.24]].forEach(([fr, dt]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = fr;
      g.gain.setValueAtTime(0, t + dt);
      g.gain.linearRampToValueAtTime(0.14, t + dt + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + dt + 1.1);
      o.connect(g); g.connect(this.master);
      o.start(t + dt); o.stop(t + dt + 1.2);
    });
  }

  /** A short soft blip (race countdown, checkpoints, game start). */
  beep(freq = 880) {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    o2.type = 'triangle'; o2.frequency.value = freq * 2;
    const g2 = ctx.createGain(); g2.gain.value = 0.15;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.master);
    o.start(t); o2.start(t); o.stop(t + 0.25); o2.stop(t + 0.25);
  }

  /** Two fight balloons bouncing off each other (k 0..1: how hard), dist metres from the player. */
  boing(k = 0.5, dist = 0) {
    if (!this.ready || dist > 45 || (this._boingT && this.ctx.currentTime - this._boingT < 0.12)) return;
    const ctx = this.ctx, t = ctx.currentTime;
    this._boingT = t;
    const v = 1 / (1 + dist / 6);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140 + k * 60, t); o.frequency.exponentialRampToValueAtTime(320 + k * 140, t + 0.09); o.frequency.exponentialRampToValueAtTime(110, t + 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((0.25 + k * 0.25) * v + 0.0002, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.34);
  }

  /** A balloon bursting. */
  pop() {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600 + Math.random() * 1200; f.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.3, 0.15);
  }

  /** A firework going off `dist` metres away (sound arrives later). */
  bang(dist) {
    if (!this.ready || dist > 600) return;
    const ctx = this.ctx, t = ctx.currentTime + dist / 343;
    const vol = Math.min(0.4, 32 / (dist + 20));
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.9);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, 0, 0.5);
    for (let k = 0; k < 5; k++) {
      const tk = t + 0.25 + Math.random() * 0.9;
      const c = ctx.createBufferSource(); c.buffer = this.noise;
      const hf = ctx.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 3500; hf.Q.value = 0.8;
      const cg = ctx.createGain(); cg.gain.setValueAtTime(vol * 0.18, tk); cg.gain.exponentialRampToValueAtTime(0.0005, tk + 0.05);
      c.connect(hf); hf.connect(cg); cg.connect(this.master); c.start(tk, Math.random() * 0.4, 0.06);
    }
  }

  /**
   * Per frame. mode: 'foot' | 'camel' | 'cart'. Distances in metres: the music comes from the
   * main stage, the dhol from the dhol circle. concert: 0.25 warm-up .. 1 the concert.
   */
  update(dt, { mode, cartSpeed, cartNear, dholDist, stageDist = 1e9, stallDist = 1e9, concert = 0.25 }) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    // electric motor
    const sv = Math.abs(cartSpeed);
    this.motor.g.gain.setTargetAtTime(mode === 'cart' ? 0.05 + sv * 0.03 : (sv > 0.2 ? 0.16 * cartNear : 0), t, 0.1);
    if (this.motor.src.buffer) this.motor.src.playbackRate.setTargetAtTime(0.6 + sv * 0.1, t, 0.1);
    // the music from the stage: far off it is faint and muffled, and the closer you walk the
    // louder and clearer it gets, until it is full and crisp at the front of the stage
    const near = clamp(1 - (stageDist - 12) / 210, 0, 1);
    const mv = near * near;
    const level = 0.6 + 0.35 * clamp((concert - 0.25) / 0.75, 0, 1);
    this.music.g.gain.setTargetAtTime(mv * level * (this.songOn ? 0 : 1), t, 0.6);
    this.music.filter.frequency.setTargetAtTime(450 + 17500 * Math.pow(near, 3), t, 0.4);
    // the dhol troupe: silent, so only the song is heard
    this.dhol.g.gain.setTargetAtTime(0, t, 0.3);
    // the night: always there, quieter when the music is loud
    this.amb.g.gain.setTargetAtTime(0.55 * (1 - mv * 0.6), t, 0.5);
  }
}
