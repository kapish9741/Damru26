// privacy and safety in the multiplayer game
const KEY = 'rcr-privacy';
export const DEFAULTS = { showName: true, onMap: true, voice: 'everyone', ptt: false, chat: 'everyone', filter: true, direct: true, photoNames: false };

export function loadPrivacy() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
  const out = { ...DEFAULTS };
  for (const k in DEFAULTS) if (typeof saved[k] === typeof DEFAULTS[k]) out[k] = saved[k];
  return out;
}

export function savePrivacy(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* private browsing */ }
}

// removes everything the game keeps on this device (name, student, settings)
export function clearDeviceData() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('rcr-') || k.startsWith('sb-')) localStorage.removeItem(k);
    sessionStorage.clear();
  } catch (e) { /* nothing kept */ }
}

// --- chat filters ---
// personal details
const PERSONAL = [
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)*/g,
  /\+?\d(?:[\s.-]?\d){7,}/g,
  /\b(?:https?:\/\/|www\.)\S+/gi,
  /\b[\w-]+\.(?:com|in|net|org|io|me|gg|ly|co|app|xyz|link|site|online|live|tv)\b(?:\/\S*)?/gi,
  /(^|\s)@[\w.]{3,}/g,
];

// hides personal details in a message you are about to send
export function hidePersonal(text) {
  let out = text, hid = false;
  for (const re of PERSONAL) {
    out = out.replace(re, (m, ...rest) => {
      hid = true;
      return (typeof rest[0] === 'string' ? rest[0] : '') + '•••';  // the @handle pattern keeps the space before it
    });
  }
  return { text: out.replace(/\s+/g, ' ').trim(), hid };
}

// rude words, in English and in Hindi written in English letters
const RUDE = ['fuck', 'fck', 'fuk', 'shit', 'bitch', 'bastard', 'asshole', 'dickhead', 'cunt', 'slut', 'whore', 'retard', 'nigg', 'motherf',
  'chutiy', 'chutia', 'madarchod', 'madarc', 'behenchod', 'bhenchod', 'benchod', 'bhosd', 'bsdk', 'gandu', 'gaand', 'lund', 'lauda', 'laude', 'lodu',
  'randi', 'harami', 'kamina', 'kutiya', 'chod', 'jhaat', 'tatti'];
const RUDE_RE = new RegExp(`\\b(?:${RUDE.join('|')})\\w*|\\b(?:mc|bc|mf|wtf|stfu)\\b`, 'gi');

// hides rude words in a message from another player
export function hideRude(text) {
  return text.replace(RUDE_RE, (m) => m[0] + '*'.repeat(Math.max(2, m.length - 1)));
}

// --- the panels ---
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hex = (c) => '#' + c.toString(16).padStart(6, '0');

// the players on the campus
export function playersPanel(me, list) {
  const rows = list.map((p) => `
    <li class="pl-row${p.blocked ? ' is-blocked' : ''}">
      <span class="pl-dot" style="background:${p.team ? hex(p.team) : '#62d8ff'}"></span>
      <span class="pl-name">${esc(p.name)}${p.talking ? ' <i class="pl-talk" title="Talking">🔊</i>' : ''}</span>
      <span class="pl-far">${p.blocked ? 'Blocked' : p.dist === null ? 'Hidden' : p.dist < 1000 ? Math.round(p.dist) + ' m' : ''}</span>
      ${p.blocked ? '' : `<button data-act="mute" data-id="${esc(p.id)}">${p.muted ? 'Unmute' : 'Mute'}</button>`}
      <button data-act="block" data-id="${esc(p.id)}" class="${p.blocked ? '' : 'pl-block'}">${p.blocked ? 'Unblock' : 'Block'}</button>
    </li>`).join('');
  return {
    body: `
      <div class="pn-tag">ON THE CAMPUS NOW · ${list.length + 1}</div>
      <h2>Players</h2>
      <ul class="pl-list">
        <li class="pl-row pl-me"><span class="pl-dot" style="background:#ff9f2e"></span><span class="pl-name">${esc(me.name)} <i>(you)</i></span><span class="pl-far">${me.hidden ? 'Others see “Student”' : ''}</span></li>
        ${rows || '<li class="pl-empty">Nobody else is here right now. Copy the game\'s link and send it to your friends.</li>'}
      </ul>
      <p class="pl-note"><b>Mute</b> stops their voice. <b>Block</b> hides their chat and voice both ways and stops them riding with you, until you leave the game.</p>`,
    foot: `<button data-act="link">Copy the game's link</button><button data-act="privacy">Privacy &amp; safety</button><button data-act="close">Close</button>`,
  };
}

const check = (k, on, title, sub) => `
  <label class="pv-row"><input type="checkbox" data-set="${k}"${on ? ' checked' : ''}><span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span></label>`;
const choose = (k, val, title, opts) => `
  <div class="pv-row pv-choose"><b>${title}</b><span class="pv-seg">${opts.map(([v, t]) => `<button type="button" data-act="set" data-key="${k}" data-val="${v}" class="${v === val ? 'on' : ''}">${t}</button>`).join('')}</span></div>`;

// privacy & safety
export function privacyPanel(p, { online }) {
  return {
    body: `
      <div class="pn-tag">PRIVACY &amp; SAFETY</div>
      <h2>Your privacy</h2>
      <div class="pv-group"><h3>What others see</h3>
        ${check('showName', p.showName, 'Show my name to other players', 'Off: you appear as “Student”.')}
        ${check('onMap', p.onMap, 'Show me on other players’ maps', 'Off: you are left off their maps and the players list shows you as hidden.')}
        ${check('photoNames', p.photoNames, 'Show name tags in my photos', 'Off: photos you take show no one’s name.')}
      </div>
      <div class="pv-group"><h3>Voice chat</h3>
        ${choose('voice', p.voice, 'Hear voice chat from', [['everyone', 'Everyone near me'], ['nobody', 'Nobody']])}
        ${check('ptt', p.ptt, 'Push to talk', 'Your microphone only sends while you hold V (or hold the microphone button).')}
      </div>
      <div class="pv-group"><h3>Text chat</h3>
        ${choose('chat', p.chat, 'Show chat from', [['everyone', 'Everyone'], ['nobody', 'Nobody']])}
        ${check('filter', p.filter, 'Hide rude words', 'In English and in Hindi written in English letters.')}
      </div>
      <div class="pv-group"><h3>Connection</h3>
        ${choose('direct', p.direct ? 'direct' : 'private', 'How you connect', [['direct', 'Direct'], ['private', 'Private']])}
        <p class="pv-small">${p.direct
    ? '<b>Direct</b> (smoothest): your game talks straight to the players near you, so their browsers can see your internet (IP) address, as in most online games.'
    : '<b>Private</b>: everything goes through the game\'s server, so other players never see your internet (IP) address. Others move a little less smoothly, and voice chat is off.'}</p>
      </div>
      <div class="pv-group"><h3>Always on</h3>
        <ul class="pv-list">
          <li>Phone numbers, e-mail and UPI ids, links and @handles you type in chat are hidden before they are sent.</li>
          <li>Your microphone is off until you turn voice chat on, and goes only to players within about 35 m.</li>
          <li>Nothing is recorded: chat, voice and positions go from player to player and are not saved anywhere.</li>
          <li>Photos stay on your device; they are never uploaded.</li>
          <li>There is no account and no sign-in: other players only know the name you type.</li>
        </ul>
      </div>
      <div class="pv-group"><h3>Your data</h3>
        <div class="pv-btns">
          <button data-act="clear">Clear my data on this device</button>
          <a href="privacy.html" target="_blank" rel="noopener">Read the privacy notice ↗</a>
        </div>
        ${online ? '' : '<p class="pv-small">You are playing on your own right now, so none of this is shared.</p>'}
      </div>`,
    foot: `<button data-act="players">Players</button><button data-act="close">Done</button><span class="pn-hint">Saved on this device · Esc to close</span>`,
  };
}
