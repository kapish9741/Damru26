// how players find each other
export const ROOM_SIZE = 30;  // one campus for everyone

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Supabase Realtime
export class SupabaseTransport {
  constructor(supabase, prefix = 'damru26:') {
    this.prefix = prefix;
    this.client = supabase.realtime;
    this.supabase = supabase;
    this.outboxes = new Map();
    this.onPeers = () => {};
    this.onSignal = () => {};
    this.peers = new Map();
  }

  // joins room `room` (or the first public room with space when room starts with 'pub')
  async join(room, me) {
    this.me = me;
    try { await this.client.setAuth(); } catch (e) { /* not signed in: the key is enough */ }
    const tries = room === 'pub' ? Array.from({ length: 9 }, (_, i) => 'pub' + (i + 1)) : [room];
    for (const r of tries) {
      const ok = await this.tryRoom(r);
      if (ok === 'joined') { this.room = r; this.checkLater(); return r; }
      if (ok === 'full' && room !== 'pub') throw new Error('full');
    }
    throw new Error('full');
  }

  async tryRoom(room) {
    const topic = this.prefix + room;
    const ch = this.client.channel(topic, { config: { presence: { key: this.me.id, enabled: true }, broadcast: { self: false } } });
    let synced = false;
    ch.on('presence', { event: 'sync' }, () => {
      synced = true;
      if (this.lobby === ch) this.readPresence();
    });
    const status = await new Promise((resolve) => {
      ch.subscribe((s, err) => {
        if (s === 'SUBSCRIBED') resolve('ok');
        else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') resolve(err ? String(err.message || err) : s);
      });
      setTimeout(() => resolve('TIMED_OUT'), 12000);
    });
    if (status !== 'ok') { this.client.removeChannel(ch); throw new Error('Supabase: ' + status); }
    for (let i = 0; i < 25 && !synced; i++) await wait(100);
    const others = Object.keys(ch.presenceState()).filter((k) => k !== this.me.id).length;
    if (others >= ROOM_SIZE - 1) { await this.client.removeChannel(ch); return 'full'; }   // 30 already here: try the next copy
    this.lobby = ch;
    // my inbox
    this.inbox = this.client.channel(topic + ':' + this.me.id, { config: { broadcast: { self: false } } });
    this.inbox.on('broadcast', { event: 'sig' }, ({ payload }) => { if (payload && payload.from) this.onSignal(payload.from, payload.m); });
    await new Promise((resolve) => { this.inbox.subscribe((s) => { if (s === 'SUBSCRIBED') resolve(); }); setTimeout(resolve, 8000); });
    await ch.track(this.me);
    this.readPresence();
    return 'joined';
  }

  // supabase's list of who's in a room lags a few seconds, so when lots of people join at once a
  // room can end up with more than 30. a bit after joining check again: everyone sorts the room by
  // when they joined, and whoever comes after the 30th moves on to the next copy of the campus
  checkLater() {
    clearTimeout(this.lateT);
    const check = async (again) => {
      if (!this.lobby || this.moving) return;
      const all = Object.values(this.lobby.presenceState()).map((v) => v[0]).filter((m) => m && m.id);
      all.sort((a, b) => (a.joined - b.joined) || (a.id < b.id ? -1 : 1));
      const i = all.findIndex((m) => m.id === this.me.id);
      if (i >= ROOM_SIZE) await this.moveOn();
      else if (again) this.lateT = setTimeout(() => check(false), 10000);
    };
    this.lateT = setTimeout(() => check(true), 5000);
  }

  async moveOn() {
    const n = parseInt(this.room.slice(3), 10) + 1;
    if (!(n <= 9)) return;
    this.moving = true;
    this.closeRoom();
    this.onPeers([]);                                  // everyone here is gone for me
    for (let r = n; r <= 9; r++) {
      try { if ((await this.tryRoom('pub' + r)) === 'joined') { this.room = 'pub' + r; break; } } catch (e) { /* the next one */ }
    }
    this.moving = false;
    if (this.lobby) this.checkLater();
  }

  closeRoom() {
    for (const ch of [this.lobby, this.inbox, ...this.outboxes.values()]) if (ch) { try { this.client.removeChannel(ch); } catch (e) { /* gone */ } }
    this.outboxes.clear();
    this.lobby = this.inbox = null;
  }

  readPresence() {
    const state = this.lobby.presenceState(), list = [];
    for (const k in state) {
      if (k === this.me.id) continue;
      const m = state[k][0];
      if (m && m.id) list.push(m);
    }
    this.onPeers(list);
  }

  // updates what the others see about me in the room list (name, look)
  async update(meta) {
    Object.assign(this.me, meta);
    if (this.lobby) try { await this.lobby.track(this.me); } catch (e) { /* later */ }
  }

  // A message to one player's inbox
  send(to, m) {
    if (!this.lobby) return;
    let ch = this.outboxes.get(to);
    if (!ch) {
      ch = this.client.channel(this.prefix + this.room + ':' + to);
      this.outboxes.set(to, ch);
    }
    ch.httpSend('sig', { from: this.me.id, m }).catch(() => {});
  }

  forget(id) {
    const ch = this.outboxes.get(id);
    if (ch) { this.client.removeChannel(ch); this.outboxes.delete(id); }
  }

  leave() {
    try { this.client.removeAllChannels(); this.client.disconnect(); } catch (e) { /* gone */ }
  }
}

// tabs on one computer (BroadcastChannel)
export class LocalTransport {
  constructor() {
    this.onPeers = () => {};
    this.onSignal = () => {};
    this.peers = new Map();
  }

  async join(room, me) {
    this.me = me;
    this.room = room === 'pub' ? 'pub1' : room;
    this.bc = new BroadcastChannel('damru26-local-' + this.room);
    this.bc.onmessage = (e) => {
      const d = e.data;
      if (!d || d.from === me.id) return;
      if (d.k === 'hello') {
        const old = this.peers.get(d.from);
        this.peers.set(d.from, { meta: d.meta, seen: performance.now() });
        if (!old) { this.post({ k: 'hello', meta: this.me }); this.list(); }
        else if (JSON.stringify(old.meta) !== JSON.stringify(d.meta)) this.list();  // a new name or setting
      } else if (d.k === 'bye') {
        this.peers.delete(d.from); this.list();
      } else if (d.k === 'sig' && d.to === me.id) this.onSignal(d.from, d.m);
    };
    this.post({ k: 'hello', meta: me });
    this.timer = setInterval(() => {
      this.post({ k: 'hello', meta: this.me });
      const now = performance.now();
      let changed = false;
      for (const [id, p] of this.peers) if (now - p.seen > 4000) { this.peers.delete(id); changed = true; }
      if (changed) this.list();
    }, 1000);
    addEventListener('pagehide', () => this.leave());
    await wait(300);
    return this.room;
  }

  post(d) { if (this.bc) this.bc.postMessage({ ...d, from: this.me.id }); }   // nothing after leave()
  list() { this.onPeers([...this.peers.values()].map((p) => p.meta)); }
  async update(meta) { Object.assign(this.me, meta); this.post({ k: 'hello', meta: this.me }); }
  send(to, m) { this.post({ k: 'sig', to, m }); }
  forget() {}
  leave() { if (this.bc) { this.post({ k: 'bye' }); clearInterval(this.timer); this.bc.close(); this.bc = null; } }
}
