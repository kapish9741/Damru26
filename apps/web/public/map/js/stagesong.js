// "Now on stage": the real song from the headliner, played through the official YouTube upload on
// Navjot Ahuja's own channel ("Khat (Official Audio)"). The player is a small visible card that
// appears when you walk up to the main stage; the closer you get the louder it plays, and it pauses
// and hides when you walk away. Nothing is downloaded or copied: YouTube streams it, as on any page.
const VIDEO = 'LUgpPmj6nR8';
const SHOW_AT = 70, HIDE_AT = 85;           // metres from the stage

export class StageSong {
  constructor(stage, audio) {
    this.stage = stage;
    this.audio = audio;
    this.visible = false;
    this.dismissed = false;
    this.frame = null;
    this.ready = false;
    this.lastVol = -1;
    this.volTimer = 0;
    const el = document.createElement('div');
    el.id = 'song';
    el.hidden = true;
    el.innerHTML = `
      <div class="sg-head">
        <div><div class="sg-tag">NOW ON STAGE</div><div class="sg-title">Navjot Ahuja · Khat</div></div>
        <button class="sg-x" aria-label="Close">✕</button>
      </div>
      <div class="sg-frame"></div>
      <div class="sg-foot">Official audio from Navjot Ahuja's YouTube channel ·
        <a href="https://www.youtube.com/watch?v=${VIDEO}" target="_blank" rel="noopener">open on YouTube</a></div>`;
    (document.getElementById('hud') || document.body).appendChild(el);
    for (const ev of ['touchstart', 'pointerdown', 'mousedown']) el.addEventListener(ev, (e) => e.stopPropagation());
    el.querySelector('.sg-x').addEventListener('click', () => { this.dismissed = true; this.hide(); });
    this.el = el;
    // the player tells us when it is ready to take commands
    window.addEventListener('message', (e) => {
      if (!this.frame || e.source !== this.frame.contentWindow) return;
      let d = e.data;
      try { if (typeof d === 'string') d = JSON.parse(d); } catch (err) { return; }
      if (d && (d.event === 'onReady' || d.event === 'initialDelivery' || d.event === 'infoDelivery')) this.ready = true;
    });
  }

  send(func, args = []) {
    if (!this.frame || !this.frame.contentWindow) return;
    this.frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  }

  show() {
    this.visible = true;
    this.el.hidden = false;
    if (!this.frame) {
      const f = document.createElement('iframe');
      const origin = encodeURIComponent(location.origin);
      f.src = `https://www.youtube-nocookie.com/embed/${VIDEO}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&modestbranding=1&origin=${origin}`;
      f.title = 'Navjot Ahuja – Khat (Official Audio)';
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.addEventListener('load', () => {
        f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
        setTimeout(() => this.send('playVideo'), 600);
      });
      this.el.querySelector('.sg-frame').appendChild(f);
      this.frame = f;
    } else {
      this.send('playVideo');
    }
    if (this.audio && this.audio.setSong) this.audio.setSong(true);
  }

  hide() {
    this.send('pauseVideo');
    this.visible = false;
    this.el.hidden = true;
    if (this.audio && this.audio.setSong) this.audio.setSong(false);
  }

  /** Every frame: pos is the player, active is false while a menu or the map covers the game. */
  update(dt, pos, active = true) {
    const d = Math.hypot(pos.x - this.stage.x, pos.z - this.stage.z);
    if (d > HIDE_AT) this.dismissed = false;           // walking away resets the ✕
    if (!this.visible && d < SHOW_AT && !this.dismissed && active) this.show();
    else if (this.visible && d > HIDE_AT) this.hide();
    if (!this.visible) return;
    // louder the closer you are: 25% at the edge, 100% at the front of the stage
    this.volTimer -= dt;
    if (this.volTimer <= 0) {
      this.volTimer = 0.4;
      const k = Math.max(0, Math.min(1, 1 - (d - 12) / (SHOW_AT - 12)));
      const vol = Math.round(25 + 75 * k * k);
      if (Math.abs(vol - this.lastVol) >= 3) { this.send('setVolume', [vol]); this.lastVol = vol; }
    }
  }
}
