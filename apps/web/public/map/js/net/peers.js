// a direct link to one other player (WebRTC)
import { TURN } from './config.js';

const ICE = [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  { urls: 'stun:stun.cloudflare.com:3478' },
  ...TURN,
];

// voice tuned for talking over phones and busy networks (Opus, the voice codec every browser uses)
function tuneVoice(sdp) {
  const m = sdp.match(/a=rtpmap:(\d+) opus\/48000[^\r\n]*/i);
  if (!m) return sdp;
  const pt = m[1], want = 'minptime=10;useinbandfec=1;usedtx=1;stereo=0;sprop-stereo=0;maxaveragebitrate=32000';
  const re = new RegExp(`a=fmtp:${pt} ([^\\r\\n]*)`);
  if (re.test(sdp)) {
    return sdp.replace(re, (line, params) => {
      const keep = params.split(';').filter((p) => p && !/^(minptime|useinbandfec|usedtx|stereo|sprop-stereo|maxaveragebitrate)=/.test(p));
      return `a=fmtp:${pt} ${[...keep, want].join(';')}`;
    });
  }
  return sdp.replace(m[0], `${m[0]}\r\na=fmtp:${pt} ${want}`);
}

function gathered(pc, ms = 2500) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', done); resolve(); } };
    pc.addEventListener('icegatheringstatechange', done);
    setTimeout(resolve, ms);
  });
}

export class PeerLink {
  // me, id: player ids; transport: for setting the link up; hooks: { onMessage(msg, fast)
  constructor(me, id, transport, hooks, relayOnly = false) {
    this.me = me; this.id = id; this.transport = transport; this.hooks = hooks;
    this.polite = me < id;
    this.relay = false;
    this.open = false;
    this.makingOffer = false;
    this.ignoreOffer = false;
    this.started = performance.now();
    this.restarted = false;
    this.relayOnly = relayOnly;
    if (relayOnly) { this.pc = null; this.relay = true; return; }
    this.pc = new RTCPeerConnection({ iceServers: ICE });
    const pc = this.pc;
    this.fast = pc.createDataChannel('fast', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 });
    this.safe = pc.createDataChannel('safe', { negotiated: true, id: 1, ordered: true });
    for (const ch of [this.fast, this.safe]) {
      ch.onopen = () => { this.open = this.fast.readyState === 'open' && this.safe.readyState === 'open'; if (this.open) this.relay = false; hooks.onState(); };
      ch.onclose = () => { this.open = false; hooks.onState(); };
      ch.onmessage = (e) => {
        let m;
        try { m = JSON.parse(e.data); } catch (err) { return; }
        if (m && m.k === 'desc') this.signal(m);
        else hooks.onMessage(m, ch === this.fast);
      };
    }
    pc.onnegotiationneeded = async () => {
      try {
        this.makingOffer = true;
        await pc.setLocalDescription();
        await gathered(pc);
        this.sendDesc();
      } catch (e) { /* retried on the next change */ } finally { this.makingOffer = false; }
    };
    pc.ontrack = (e) => { if (e.streams && e.streams[0]) hooks.onTrack(e.streams[0]); else hooks.onTrack(new MediaStream([e.track])); };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') {
        this.failed = true;  // the game makes a fresh link
        hooks.onState();
      }
    };
  }

  sendDesc() {
    const d = this.pc.localDescription;
    if (!d) return;
    const m = { k: 'desc', type: d.type, sdp: tuneVoice(d.sdp) };
    if (this.open) this.safe.send(JSON.stringify(m));
    else this.transport.send(this.id, m);
  }

  // A description from the other side (through the transport or our own channel)
  async signal(m) {
    if (!m || m.k !== 'desc' || !this.pc) return;
    const pc = this.pc;
    try {
      const collision = m.type === 'offer' && (this.makingOffer || pc.signalingState !== 'stable');
      this.ignoreOffer = !this.polite && collision;
      if (this.ignoreOffer) return;
      await pc.setRemoteDescription({ type: m.type, sdp: m.sdp });
      if (m.type === 'offer') {
        await pc.setLocalDescription();
        await gathered(pc);
        this.sendDesc();
      }
    } catch (e) { /* a stale description */ }
  }

  // checks the link
  check(now) {
    // not open after 4 s
    if (!this.open && !this.relay && now - this.started > 4000) { this.relay = true; this.hooks.onState(); }
  }

  get usable() { return this.open || this.relay; }

  // fast: may be dropped and arrive out of order (positions); otherwise reliable
  send(m, fast = false) {
    const ch = fast ? this.fast : this.safe;
    if (this.open && ch.readyState === 'open') {
      if (!fast && ch.bufferedAmount > 1 << 20) return;
      try { ch.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch (e) { /* closing */ }
    } else if (this.relay) this.transport.send(this.id, typeof m === 'string' ? JSON.parse(m) : m);
  }

  // voice: send this microphone track (or stop sending with null)
  setMic(track, stream) {
    if (!this.pc) return;
    const sender = this.pc.getSenders().find((s) => s.track && s.track.kind === 'audio') || this.audioSender;
    if (track) {
      if (sender) sender.replaceTrack(track);
      else {
        this.audioSender = this.pc.addTrack(track, stream);
        // voice first: ahead of positions if the network is busy, and no more than 32 kbit/s
        try {
          const p = this.audioSender.getParameters();
          if (!p.encodings || !p.encodings.length) p.encodings = [{}];
          Object.assign(p.encodings[0], { maxBitrate: 32000, priority: 'high', networkPriority: 'high' });
          this.audioSender.setParameters(p).catch(() => {});
        } catch (e) { /* older browsers: the defaults */ }
      }
    } else if (sender) sender.replaceTrack(null);
  }

  close() {
    try { if (this.pc) this.pc.close(); } catch (e) { /* closed */ }
    this.open = false;
  }
}
