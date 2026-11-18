// pop-up panels opened with E
import { PLACE_INFO } from './placeinfo.js';

// the 17 events, in the order of the poster texture (damru_posters.jpg)
const U = 'https://unstop.com/p/';
const D = '28–29 November 2026';
export const EVENTS = [
  { name: 'Caffeine Code', kind: 'Hackathon', cat: 'Tech', venue: 'Library', prize: '₹40,000', date: D, desc: 'An intense, caffeine-fuelled hackathon challenging teams to build, break, and ship under pressure.', reg: U + 'caffeine-code-damru26-rishihood-university-1779656' },
  { name: 'Take Over', kind: 'Group Dance', cat: 'Dance', venue: 'Main Auditorium', prize: '₹35,000', date: D, desc: 'Crews take the stage with synchronised choreography, explosive energy, and jaw-dropping formations.', reg: U + 'takeover-group-dance-damru26-rishihood-university-1774421' },
  { name: 'BGMI', kind: 'Esports', cat: 'Esports', venue: '4th + 5th Floor, A Block', prize: '₹40,000', date: D, desc: 'The ultimate Battlegrounds Mobile India squad showdown battling for zone dominance and campus supremacy.', reg: U + 'bgmi-damru26-rishihood-university-1779177' },
  { name: 'Clone & Conquer', kind: 'Hackathon', cat: 'Tech', venue: 'To be announced', prize: '₹15,000', date: D, desc: 'Clone, customise, and conquer: teams race to replicate and improve real-world apps in record time.', reg: U + 'clone-and-conquer-damru26-rishihood-university-1786774' },
  { name: 'Tinder for Startups', kind: 'Startup networking', cat: 'Literary', venue: 'Mini Auditorium', prize: '₹10,000', date: D, desc: 'Fast-paced networking and pitch deck speed-dating connecting budding founders and ideas.', reg: U + 'tinder-for-startups-damru26-rishihood-university-1786771' },
  { name: 'Founders on the Loose', kind: 'Founder stories', cat: 'Literary', venue: 'Mini Auditorium', prize: '₹10,000', date: D, desc: 'Visionary founders take the stage to share untold stories, bold pivots, and hard-won entrepreneurial lessons.', reg: U + 'founders-on-the-loose-damru26-rishihood-university-1786772' },
  { name: 'Real Cricket', kind: 'Esports', cat: 'Esports', venue: '4th + 5th Floor, A Block', prize: '₹5,000', date: D, desc: 'Premier virtual cricket tournament bringing tactical masterclasses and thrilling finishes.', reg: U + 'real-cricket-championship-damru26-rishihood-university-1779413' },
  { name: 'Bandish Breakouts', kind: 'Battle of Bands', cat: 'Music', venue: 'Main Stage', prize: '₹40,000', date: D, desc: 'Electrifying live band showdowns where rhythm, riffs, and raw energy collide on the main stage.', reg: U + 'bandish-breakouts-battle-of-bands-damru26-rishihood-university-1774433' },
  { name: 'Banjare', kind: 'Nukkad Natak', cat: 'Theatre', venue: 'Atrium', prize: '₹25,000', date: D, desc: 'An evocative street-theatre performance depicting nomadic spirit, folklore, and poignant tales.', reg: U + 'banjaree-nukkad-natak-damru26-rishihood-university-1775380' },
  { name: 'Kathputli', kind: 'Stage Play', cat: 'Theatre', venue: 'Main Auditorium', prize: '₹15,000', date: D, desc: 'A grand dramatic stage play weaving cultural stories and emotions through the art of theatre.', reg: U + 'kathputli-stage-play-damru26-rishihood-university-1775378' },
  { name: 'Sur Darbaar', kind: 'Solo Singing', cat: 'Music', venue: 'Main Auditorium', prize: '₹15,000', date: D, desc: 'Soulful solo vocal performances spanning classical ragas, soulful ghazals, and timeless folk melodies.', reg: U + 'sur-darbaar-solo-singing-damru26-rishihood-university-1775376' },
  { name: 'One Take', kind: 'Solo Dance', cat: 'Dance', venue: 'Main Auditorium', prize: '₹15,000', date: D, desc: 'One spotlight, one track, no second takes. High-energy solo dance performance across versatile styles.', reg: U + 'one-take-solo-dance-damru26-rishihood-university-1774410' },
  { name: 'EAFC 26', kind: 'Esports', cat: 'Esports', venue: '4th + 5th Floor, A Block', prize: '₹10,000', date: D, desc: 'Head-to-head EA Sports FC tournament testing tactical precision, skill moves, and nerves of steel.', reg: U + 'eafc-26-damru26-rishihood-university-1779589' },
  { name: 'Shabd Sangram', kind: 'Rap Battle', cat: 'Music', venue: 'Basketball Court', prize: '₹15,000', date: D, desc: 'Hard-hitting bar-for-bar lyrical warfare, rhythm, and flow in the ultimate rap battle faceoff.', reg: U + 'shabd-sangram-rap-battle-damru26-rishihood-university-1789655' },
  { name: 'Shahi Libaas', kind: 'Fashion Show', cat: 'Art', venue: 'Main Stage', prize: '₹50,000', date: D, desc: "Damru's signature runway spectacle blending royal Rajasthani heritage with modern haute couture.", reg: U + 'fashion-show-damru26-rishihood-university-1775382' },
  { name: 'Draven', kind: 'MUN', cat: 'Literary', venue: 'Conference Hall', prize: '₹40,000', date: D, desc: 'Model United Nations diplomacy simulation debating geopolitical crises and passing historic resolutions.', reg: U + 'draven-mun-2026-damru26-rishihood-university-1779726' },
  { name: 'Collision', kind: 'Street Dance Off', cat: 'Dance', venue: 'Basketball Court', prize: '₹25,000', date: D, desc: 'Fierce 1v1 and crew dance battles in popping, locking, breaking, and electric hip-hop cyphers.', reg: U + 'collision-street-dance-damru26-rishihood-university-1774426' },
];
const ALL = EVENTS.map((e, i) => i);
const pad = (i) => String(i).padStart(2, '0');

export class Panels {
  constructor() {
    const el = document.createElement('div');
    el.id = 'panel';
    el.hidden = true;
    el.innerHTML = `
      <div class="pn-card">
        <button class="pn-x" data-act="close" aria-label="Close">✕</button>
        <div class="pn-body"></div>
        <div class="pn-foot"></div>
      </div>`;
    (document.getElementById('hud') || document.body).appendChild(el);
    this.el = el;
    this.body = el.querySelector('.pn-body');
    this.foot = el.querySelector('.pn-foot');
    this.kind = null;
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]');
      if (a) { this.act(a.dataset.act, a); e.stopPropagation(); return; }
      if (e.target === el) this.close();
    });
    // a setting ticked on or off (Privacy & safety)
    el.addEventListener('change', (e) => {
      const t = e.target.closest('[data-set]');
      if (t && this.onAct) { this.onAct('toggle', t); this.redraw(); }
    });
    // touch: keep taps on the panel from reaching the game
    for (const ev of ['touchstart', 'pointerdown', 'mousedown']) el.addEventListener(ev, (e) => e.stopPropagation());
  }

  get open() { return !this.el.hidden; }

  act(a, el) {
    if (a === 'close') this.close();
    else if (this.onAct) { if (this.onAct(a, el) !== false && this.render) this.redraw(); }
    else if (a === 'prev') this.step(-1);
    else if (a === 'next') this.step(1);
    else if (a === 'all') { this.list = this.list === ALL ? this.boardList : ALL; this.i = 0; this.drawEvent(); }
  }

  close() { this.el.hidden = true; this.kind = null; this.render = null; this.onAct = null; }

  // A panel drawn by render() -> { body, foot }
  openCustom(kind, render, onAct) {
    this.kind = kind;
    this.render = render;
    this.onAct = onAct;
    this.el.hidden = false;
    this.el.className = 'pn-' + kind;
    this.redraw();
  }

  redraw() {
    if (!this.render) return;
    const card = this.el.querySelector('.pn-card'), top = card.scrollTop;
    const { body, foot } = this.render();
    this.body.innerHTML = body;
    this.foot.innerHTML = foot;
    card.scrollTop = top;
  }

  // keys while open
  keys(input) {
    if (input.hit('KeyE') || input.hit('Escape') || input.hit('Enter')) { this.close(); return; }
    if (this.kind === 'events') {
      if (input.hit('ArrowRight') || input.hit('KeyD')) this.step(1);
      if (input.hit('ArrowLeft') || input.hit('KeyA')) this.step(-1);
      if (input.hit('Tab')) this.act('all');
    }
  }

  step(d) {
    if (this.kind !== 'events') return;
    this.i = (this.i + d + this.list.length) % this.list.length;
    this.drawEvent();
  }

  // --- event boards ---
  openEvents(title, list) {
    this.render = null; this.onAct = null;
    this.kind = 'events';
    this.title = title;
    this.boardList = list;
    this.list = list;
    this.i = 0;
    this.el.hidden = false;
    this.el.className = 'pn-events';
    this.drawEvent();
  }

  drawEvent() {
    const k = this.list[this.i], e = EVENTS[k];
    this.body.innerHTML = `
      <div class="ev-wrap">
        <img class="ev-img" src="assets/posters/ev${pad(k)}.jpg" alt="${e.name} poster">
        <div class="ev-info">
          <div class="pn-tag">DAMRU '26 · ${this.list === ALL ? 'ALL EVENTS' : this.title}</div>
          <h2>${e.name}</h2>
          <div class="ev-kind">${e.kind} · ${e.cat}</div>
          <p class="ev-desc">“${e.desc}”</p>
          <div class="ev-row"><span>Venue</span><b>${e.venue}</b></div>
          <div class="ev-row"><span>Prize pool</span><b>${e.prize}</b></div>
          <div class="ev-row"><span>When</span><b>${e.date}</b></div>
          <div class="ev-links">
            <a class="ev-reg" href="${e.reg}?utm_source=damrufest.in" target="_blank" rel="noopener">Register on Unstop ↗</a>
            <a class="ev-site" href="https://www.damrufest.in/events" target="_blank" rel="noopener">All events on damrufest.in ↗</a>
          </div>
          <div class="ev-count">${this.i + 1} / ${this.list.length}</div>
        </div>
      </div>`;
    this.foot.innerHTML = `
      <button data-act="prev">◀ Prev</button>
      <button data-act="all">${this.list === ALL ? 'Only this board' : `All ${EVENTS.length} events`}</button>
      <button data-act="next">Next ▶</button>
      <span class="pn-hint">← → to browse · E to close</span>`;
  }

  // --- places ---
  openPlace(place) {
    this.render = null; this.onAct = null;
    const d = PLACE_INFO[place.id] || {};
    this.kind = 'place';
    this.el.hidden = false;
    this.el.className = 'pn-place';
    const paras = (d.paras || [place.info]).map((t) => `<p>${t}</p>`).join('');
    const facts = d.facts && d.facts.length ? `<ul class="pl-facts">${d.facts.map((f) => `<li>${f}</li>`).join('')}</ul>` : '';
    this.body.innerHTML = `
      <div class="pn-tag">ABOUT THIS PLACE${d.sub ? ' · ' + d.sub : ''}</div>
      <h2>${place.name}</h2>
      ${paras}${facts}
      ${d.src ? `<div class="pl-src">Source: ${d.src}</div>` : ''}`;
    this.foot.innerHTML = '<button data-act="close">Close</button><span class="pn-hint">E or Esc to close</span>';
  }
}
