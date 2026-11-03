// Pop-up panels opened with E: the Damru '26 event viewer (at the event boards) and the
// "about this place" panel (at every place on the map). While one is open the game pauses input.
import { PLACE_INFO } from './placeinfo.js';

// the 17 events, in the order of the poster texture (damru_posters.jpg) and assets/posters/evNN.jpg;
// names, types, prize pools and dates as printed on the official Damru '26 posters
export const EVENTS = [
  { name: 'Caffeine Code', kind: 'Hackathon', prize: '₹40,000', date: '28th & 29th November' },
  { name: 'Take Over', kind: 'Group Dance', prize: '₹35,000', date: '28th & 29th November' },
  { name: 'BGMI', kind: 'Esports Competition', prize: '₹40,000', date: '28th & 29th November' },
  { name: 'Clone & Conquer', kind: 'Hackathon', prize: '₹15,000', date: '28th & 29th November' },
  { name: 'Tinder for Startups', kind: 'Startup event', prize: '₹10,000', date: '28th & 29th November' },
  { name: 'Founders on the Loose', kind: 'Startup event · “Rai ka Pahaad Banana”', prize: '₹10,000', date: '28th & 29th November' },
  { name: 'Real Cricket', kind: 'Esports Competition', prize: '₹5,000', date: '28th & 29th November' },
  { name: 'Bandish Breakouts', kind: 'Battle of Bands', prize: '₹40,000', date: '28th & 29th November' },
  { name: 'Banjare', kind: 'Nukkad Natak (street play)', prize: '₹25,000', date: '28th & 29th November' },
  { name: 'Kathputli', kind: 'Stage Play', prize: '₹15,000', date: '28th & 29th November' },
  { name: 'Sur Darbaar', kind: 'Solo Singing', prize: '₹15,000', date: '28th & 29th November' },
  { name: 'One Take', kind: 'Solo Dance', prize: '₹15,000', date: '28th & 29th November' },
  { name: 'EAFC 26', kind: 'Esports Competition', prize: '₹10,000', date: '28th & 29th November' },
  { name: 'Shabd Sangram', kind: 'Rap Battle', prize: '₹15,000', date: '28th & 29th November' },
  { name: 'Shahi Libaas', kind: 'Fashion Show', prize: '₹50,000', date: '28th & 29th November' },
  { name: 'Draven', kind: 'MUN (Model United Nations)', prize: '₹40,000', date: '29th November' },
  { name: 'Collision', kind: 'Street Dance Off', prize: '₹25,000', date: '28th & 29th November' },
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
      if (a) { this.act(a.dataset.act); e.stopPropagation(); return; }
      if (e.target === el) this.close();
    });
    // touch: keep taps on the panel from reaching the game
    for (const ev of ['touchstart', 'pointerdown', 'mousedown']) el.addEventListener(ev, (e) => e.stopPropagation());
  }

  get open() { return !this.el.hidden; }

  act(a) {
    if (a === 'close') this.close();
    else if (a === 'prev') this.step(-1);
    else if (a === 'next') this.step(1);
    else if (a === 'all') { this.list = this.list === ALL ? this.boardList : ALL; this.i = 0; this.drawEvent(); }
  }

  close() { this.el.hidden = true; this.kind = null; }

  /** Keys while open: E / Enter / Esc close, arrows (or A / D) browse the events. */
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

  // ---------------------------------------------------------------- event boards
  openEvents(title, list) {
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
          <div class="ev-kind">${e.kind}</div>
          <div class="ev-row"><span>Prize pool</span><b>${e.prize}</b></div>
          <div class="ev-row"><span>When</span><b>${e.date}</b></div>
          <div class="ev-row"><span>Where</span><b>Rishihood University, Sonipat</b></div>
          <div class="ev-count">${this.i + 1} / ${this.list.length}</div>
        </div>
      </div>`;
    this.foot.innerHTML = `
      <button data-act="prev">◀ Prev</button>
      <button data-act="all">${this.list === ALL ? 'Only this board' : `All ${EVENTS.length} events`}</button>
      <button data-act="next">Next ▶</button>
      <span class="pn-hint">← → to browse · E to close</span>`;
  }

  // ---------------------------------------------------------------- places
  openPlace(place) {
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
