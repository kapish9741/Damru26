// game sounds: 3 recorded loops + songs + effects made in code
import { bytes } from './assets.js';
import { clamp } from './util.js';

// each loop file has PAD seconds of wrap-around before and after the loop itself
const PAD = 0.5;
// the songs from the stage, played in turn on repeat
export const SONGS = [
  { title: 'Khat', file: 'assets/audio/khat.mp3' },
  { title: 'Intezaar', file: 'assets/audio/intezaar.mp3' },
];
const LOOPS = { campus_night: 30, fest_music: 16 * 4 * 60 / 92, dhol_loop: 4 * 4 * 60 / 92 };

// the songs from the stage, a little under the rest of the fest
const SONG_LEVEL = 0.77;

export class GameAudio {
  constructor() {
    this.raw = {};
    this.ready = false;
    this.muted = false;
    this.loading = Promise.all(['campus_night', 'fest_music', 'dhol_loop', 'cartmotor'].map((n) =>
      bytes(`assets/audio/${n}.mp3`).then((b) => { this.raw[n] = b; }).catch(() => {})));
  }

  // must run inside a user gesture (the Start button)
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
    // A looping source → (filter) → gain → master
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
    this.music = loop('fest_music', 0, mf);
    this.dhol = loop('dhol_loop', 0);
    this.motor = loop('cartmotor', 0);
    // Navjot Ahuja's songs from the main stage, one after the other, round and round
    try {
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('ended', () => this.nextSong());
      el.addEventListener('error', () => { this.songErrors = (this.songErrors || 0) + 1; if (this.songErrors < 4) this.nextSong(); else this.songBroken = true; });
      const sf = ctx.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 900; sf.Q.value = 0.4;
      const sg = ctx.createGain(); sg.gain.value = 0;
      ctx.createMediaElementSource(el).connect(sf); sf.connect(sg); sg.connect(this.master);
      this.song = { el, f: sf, g: sg, i: 0 };
      el.src = SONGS[0].file;
      this.playSong();
      // some browsers (iPhone Safari) only let a song start on a tap or key press
      const kick = () => {
        if (document.hidden) return;
        if (ctx.state !== 'running') ctx.resume().catch(() => {});  // iPhone: 'interrupted' after a call or an alarm
        if (this.song && this.song.el.paused && !this.songBroken) this.playSong();
      };
      for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, kick, { passive: true });
    } catch (e) { this.song = null; }
    // a short noise buffer for fireworks and pops
    const n = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = n;
    this.ready = true;
    if (ctx.state === 'suspended') ctx.resume();
    // stop all sound while the tab or the app is in the background
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        ctx.suspend().catch(() => {});
        if (this.song && !this.song.el.paused) { this.song.el.pause(); this.songWasOn = true; }
      } else {
        ctx.resume().catch(() => {});
        if (this.song && this.songWasOn && !this.songBroken) { this.songWasOn = false; this.playSong(); }
      }
    });
  }

  playSong() {
    const s = this.song;
    if (!s) return;
    const pr = s.el.play();
    if (pr && pr.catch) pr.catch(() => { this.songBlocked = true; });
  }

  // on to the next song in the queue (after Khat comes Intezaar, then Khat again)
  nextSong() {
    const s = this.song;
    if (!s) return;
    s.i = (s.i + 1) % SONGS.length;
    s.el.src = SONGS[s.i].file;
    this.playSong();
  }

  // the song playing now, e.g. "Khat"
  get songTitle() { return this.song && !this.songBroken ? SONGS[this.song.i].title : ''; }

  // A ball or cone hit or landing (k 0..1), dist metres away
  bump(k = 0.5, dist = 0, kind = 'football') {
    if (!this.ready || dist > 40 || (this._bumpT && this.ctx.currentTime - this._bumpT < 0.05)) return;
    if (kind === 'beach') { this.boing(k, dist); return; }
    const ctx = this.ctx, t = ctx.currentTime;
    this._bumpT = t;
    const v = (0.12 + 0.3 * k) / (1 + dist / 6);
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = kind === 'cone' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'cone' ? 1300 : 700; f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'cone' ? 0.09 : 0.14));
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.3, 0.16);
  }


  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }

  // A soft three-note bell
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

  // A short soft blip (game start and prompts)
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

  // the e-cart's horn
  horn(dist = 0) {
    if (!this.ready || dist > 70) return;
    const ctx = this.ctx, t = ctx.currentTime, v = 0.2 * Math.max(0.05, 1 - dist / 70);
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 2400;
    g.gain.setValueAtTime(0.0001, t);
    for (const [a, b] of [[0, 0.16], [0.22, 0.5]]) {
      g.gain.exponentialRampToValueAtTime(v, t + a + 0.02);
      g.gain.setValueAtTime(v, t + b - 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + b);
    }
    for (const fr of [415, 523]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth'; o.frequency.value = fr;
      o.connect(f); o.start(t); o.stop(t + 0.55);
    }
    f.connect(g); g.connect(this.master);
  }

  // A soft swish as you jump
  hop() {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9;
    f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.3, 0.18);
  }

  // A soft thud as you land
  land() {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.3, 0.15);
  }

  // two fight balloons bouncing off each other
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

  // A balloon bursting
  pop() {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1600 + Math.random() * 1200; f.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.3, 0.15);
  }

  // A firework going off `dist` metres away (sound arrives later)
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

  // per frame. mode: 'foot' | 'camel' | 'cart'. Distances in metres: the music comes from the main
  update(dt, { mode, cartSpeed, cartNear, dholDist, stageDist = 1e9, stallDist = 1e9, concert = 0.25 }) {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    // electric motor
    const sv = Math.abs(cartSpeed);
    this.motor.g.gain.setTargetAtTime(mode === 'cart' ? 0.05 + Math.min(sv, 10) * 0.025 : (sv > 0.2 ? 0.16 * cartNear : 0), t, 0.1);
    if (this.motor.src.buffer) this.motor.src.playbackRate.setTargetAtTime(Math.min(1.7, 0.6 + sv * 0.075), t, 0.1);
    // the music from the stage
    const near = clamp(1 - (stageDist - 12) / 210, 0, 1);
    const mv = near * near;
    const dv = clamp(1 - (dholDist - 6) / 60, 0, 1);
    const level = 0.6 + 0.35 * clamp((concert - 0.25) / 0.75, 0, 1);
    // the songs: always playing, heard all over the campus. Faint and muffled far away (at Gate 2)
    let singing = false;
    const s = this.song;
    if (s && !this.songBroken) {
      singing = !s.el.paused;
      const far = clamp(1 - (stageDist - 12) / 300, 0, 1);
      s.g.gain.setTargetAtTime(SONG_LEVEL * (0.07 + 0.88 * far * far * (1 - dv * 0.35)), t, 0.5);
      s.f.frequency.setTargetAtTime(500 + 17500 * Math.pow(far, 3), t, 0.4);
    }
    this.music.g.gain.setTargetAtTime(SONG_LEVEL * mv * level * (1 - dv * 0.4) * (singing ? 0 : 1), t, 0.8);
    this.music.filter.frequency.setTargetAtTime(450 + 17500 * Math.pow(near, 3), t, 0.4);
    // the dhol troupe
    this.dhol.g.gain.setTargetAtTime(dv * dv * 0.75, t, 0.3);
    // the night: always there, quieter when the music or the dhol is loud
    this.amb.g.gain.setTargetAtTime(0.55 * (1 - Math.max(mv, dv * dv) * 0.6), t, 0.5);
  }
}
