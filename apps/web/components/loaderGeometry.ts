/*
 * Pure geometry and generated CSS for the intro loader (no DOM, so it gives identical output on the server and client).
 *
 * The jharokha arch is built from its left half (base to tip) and mirrored. Because the stroke is drawn complete and
 * *revealed* (two half-planes that rotate away, one per side), the "draw" is transform-only and runs on the compositor,
 * so it cannot stutter while the page hydrates. The rotation angles and the spark positions are sampled from the
 * path's real arc length, so the glowing spark sits exactly on the leading edge of each half.
 */

type P = [number, number];
interface Seg {
  a: P;
  b: P;
  c?: P; // quadratic control point (a line when absent)
}

export const ARCH_W = 320;
export const ARCH_H = 470;
const SIDE = 10;
const BASE_Y = ARCH_H - 8;
/** the point the reveal rotates about (below the arch's centre, so every point of the left half has a unique angle) */
const CX = ARCH_W / 2;
const CY = 300;

// left half, bottom to tip: where the straight side ends, then one cusp per foil, ending in the pointed tip
const CUSPS: P[] = [
  [SIDE, 214],
  [20, 158],
  [46, 112],
  [82, 76],
  [122, 46],
  [ARCH_W / 2, 8],
];

function foil([x0, y0]: P, [x1, y1]: P): P {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const bulge = 0.16 * len * 2;
  return [(x0 + x1) / 2 + (dy / len) * bulge, (y0 + y1) / 2 + (-dx / len) * bulge];
}

const mirror = ([x, y]: P): P => [ARCH_W - x, y];
const LEFT: Seg[] = [
  { a: [SIDE, BASE_Y], b: CUSPS[0]! },
  ...CUSPS.slice(1).map((b, i): Seg => ({ a: CUSPS[i]!, b, c: foil(CUSPS[i]!, b) })),
];
const RIGHT: Seg[] = LEFT.map((s) => ({ a: mirror(s.a), b: mirror(s.b), c: s.c ? mirror(s.c) : undefined }));

const n2 = (n: number) => String(+n.toFixed(2));
const pt = ([x, y]: P) => `${n2(x)} ${n2(y)}`;
function pathD(segs: Seg[]) {
  let d = `M${pt(segs[0]!.a)}`;
  for (const s of segs) d += s.c ? `Q${pt(s.c)} ${pt(s.b)}` : `L${pt(s.b)}`;
  return d;
}
function reverseTail(segs: Seg[]) {
  let d = "";
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i]!;
    d += s.c ? `Q${pt(s.c)} ${pt(s.a)}` : `L${pt(s.a)}`;
  }
  return d;
}

export const LEFT_D = pathD(LEFT);
export const RIGHT_D = pathD(RIGHT);
/** the doorway: a full-bleed rectangle with the arch's inside cut out (even-odd), the opening running off the bottom */
export const HOLE_D = `M-8000 -8000H8320V8470H-8000Z${LEFT_D}${reverseTail(RIGHT)}L${ARCH_W - SIDE} 2400L${SIDE} 2400Z`;

/* ------------------------------------------------------------------ sampling */

function dense(segs: Seg[]): P[] {
  const out: P[] = [];
  for (const s of segs) {
    const steps = s.c ? 40 : 30;
    for (let i = out.length ? 1 : 0; i <= steps; i++) {
      const t = i / steps;
      if (s.c) {
        const u = 1 - t;
        out.push([u * u * s.a[0] + 2 * u * t * s.c[0] + t * t * s.b[0], u * u * s.a[1] + 2 * u * t * s.c[1] + t * t * s.b[1]]);
      } else out.push([s.a[0] + (s.b[0] - s.a[0]) * t, s.a[1] + (s.b[1] - s.a[1]) * t]);
    }
  }
  return out;
}

/** n + 1 points at equal arc length along a polyline */
function equalArc(poly: P[], n: number): P[] {
  const cum = [0];
  for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1]! + Math.hypot(poly[i]![0] - poly[i - 1]![0], poly[i]![1] - poly[i - 1]![1]));
  const total = cum[cum.length - 1]!;
  const out: P[] = [];
  let j = 1;
  for (let i = 0; i <= n; i++) {
    const target = (total * i) / n;
    while (j < poly.length - 1 && cum[j]! < target) j++;
    const span = cum[j]! - cum[j - 1]! || 1;
    const f = (target - cum[j - 1]!) / span;
    out.push([poly[j - 1]![0] + (poly[j]![0] - poly[j - 1]![0]) * f, poly[j - 1]![1] + (poly[j]![1] - poly[j - 1]![1]) * f]);
  }
  return out;
}

const LEFT_POLY = dense(LEFT);
const STEPS = 48;
const LEFT_PTS = equalArc(LEFT_POLY, STEPS);

/* ------------------------------------------------------------------ easing */

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 32; i++) {
      t = (lo + hi) / 2;
      if (sx(t) < x) lo = t;
      else hi = t;
    }
    return sy(t);
  };
}
/** the time at which an easing curve reaches a given progress (so linear keyframes can reproduce the easing exactly) */
function timeAt(ease: (x: number) => number, progress: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (ease(mid) < progress) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
const DRAW_EASE = bezier(0.65, 0, 0.35, 1);
const SHEEN_EASE = bezier(0.4, 0, 0.2, 1);
const pct = (t: number) => `${(t * 100).toFixed(3)}%`;

/* ------------------------------------------------------------------ generated keyframes */

// sparks and the sheen are small squares whose own size is a fixed share of the arch width, so a percentage
// translate (which is relative to the element itself) places them in arch units on any screen size
export const SPARK_SIZE = 4; // % of the arch width
export const SHEEN_SIZE = 7;
const place = (p: P, sizePct: number): string => {
  const s = (ARCH_W * sizePct) / 100;
  return `translate(${((p[0] / s) * 100 - 50).toFixed(2)}%,${((p[1] / s) * 100 - 50).toFixed(2)}%)`;
};

function buildKeyframes() {
  // the cover is a half-plane whose edge runs from the pivot through the leading point; rotating it uncovers the stroke
  let theta = Infinity;
  const angles = LEFT_PTS.map(([x, y]) => {
    const raw = ((Math.atan2(CY - y, x - CX) * 180) / Math.PI + 360) % 360;
    theta = Math.min(theta, raw);
    return theta;
  });
  const phi = (i: number) => 90 - angles[i]! - (i === 0 ? 14 : 0); // 14deg of margin so the base is fully hidden at the start

  const times = LEFT_PTS.map((_, i) => timeAt(DRAW_EASE, i / STEPS));
  let wedgeL = "";
  let wedgeR = "";
  let sparkL = "";
  let sparkR = "";
  LEFT_PTS.forEach((p, i) => {
    const t = pct(times[i]!);
    wedgeL += `${t}{transform:rotate(${phi(i).toFixed(2)}deg)}`;
    wedgeR += `${t}{transform:rotate(${(-phi(i)).toFixed(2)}deg)}`;
    const frac = i / STEPS;
    const o = frac < 0.03 ? frac / 0.03 : frac > 0.92 ? (1 - frac) / 0.08 : 1;
    sparkL += `${t}{opacity:${Math.max(0, o).toFixed(2)};transform:${place(p, SPARK_SIZE)}}`;
    sparkR += `${t}{opacity:${Math.max(0, o).toFixed(2)};transform:${place(mirror(p), SPARK_SIZE)}}`;
  });

  // one sheen runs from the tip down the right side, with its own (gentler) easing
  let sheen = "";
  for (let i = 0; i <= STEPS; i++) {
    const frac = i / STEPS;
    const p = mirror(LEFT_PTS[STEPS - i]!);
    const o = frac < 0.12 ? frac / 0.12 : frac > 0.8 ? (1 - frac) / 0.2 : 1;
    sheen += `${pct(timeAt(SHEEN_EASE, frac))}{opacity:${(0.9 * Math.max(0, o)).toFixed(2)};transform:${place(p, SHEEN_SIZE)}}`;
  }

  return (
    `@keyframes damruWedgeL{${wedgeL}}@keyframes damruWedgeR{${wedgeR}}` +
    `@keyframes damruSparkL{${sparkL}}@keyframes damruSparkR{${sparkR}}@keyframes damruSheen{${sheen}}`
  );
}
export const KEYFRAMES_CSS = buildKeyframes();
export const PIVOT_Y_PCT = +((CY / ARCH_H) * 100).toFixed(2);

/* ------------------------------------------------------------------ exit: how far the doorway must grow */

/** half the arch's width at a given height (arch units), from the sampled outline */
function halfWidthAt(y: number): number {
  if (y >= CUSPS[0]![1]) return CX - SIDE;
  for (let i = 0; i < LEFT_POLY.length - 1; i++) {
    const a = LEFT_POLY[i]!;
    const b = LEFT_POLY[i + 1]!;
    if ((a[1] >= y && b[1] <= y) || (a[1] <= y && b[1] >= y)) {
      const f = a[1] === b[1] ? 0 : (y - a[1]) / (b[1] - a[1]);
      return CX - (a[0] + (b[0] - a[0]) * f);
    }
  }
  return 0;
}

/** the smallest scale of the arch (about its centre) whose opening contains the whole screen, plus a margin */
export function solveExitScale(vw: number, vh: number, archPxW: number): number {
  const k = archPxW / ARCH_W;
  const cx = ARCH_W / 2;
  const cy = ARCH_H / 2;
  for (let s = 1; s < 80; s += 0.04) {
    const hx = vw / (2 * k * s);
    const hy = vh / (2 * k * s);
    const top = cy - hy;
    if (top <= CUSPS[CUSPS.length - 1]![1]) continue; // above the tip: not inside the opening yet
    if (hx <= halfWidthAt(top) - 1) return +(s * 1.1).toFixed(2);
  }
  return 60;
}

/* ------------------------------------------------------------------ palace skyline (one path, inline SVG) */

export const SKY_W = 1200;
export const SKY_H = 190;
const WALL_TOP = 150;

function dome(cx: number, y0: number, w: number, dh: number) {
  const x1 = cx - w / 2;
  const x2 = cx + w / 2;
  return (
    `M${x1} ${y0}C${x1 - 5} ${y0 - dh * 0.55} ${cx - w * 0.14} ${y0 - dh * 0.85} ${cx} ${y0 - dh}` +
    `C${cx + w * 0.14} ${y0 - dh * 0.85} ${x2 + 5} ${y0 - dh * 0.55} ${x2} ${y0}Z` +
    `M${cx - 1} ${y0 - dh}V${y0 - dh - 9}H${cx + 1}V${y0 - dh}Z` +
    `M${cx} ${y0 - dh - 15}L${cx + 2.5} ${y0 - dh - 11}L${cx} ${y0 - dh - 7}L${cx - 2.5} ${y0 - dh - 11}Z`
  );
}
function chhatri(cx: number, base: number, w: number, h: number) {
  const pillarH = h * 0.5;
  const x1 = cx - w / 2;
  let d = "";
  for (let i = 0; i < 4; i++) {
    const x = x1 + (i * (w - 3)) / 3;
    d += `M${x} ${base}V${base - pillarH}H${x + 3}V${base}Z`;
  }
  d += `M${x1 - 4} ${base - pillarH}V${base - pillarH - 4}H${x1 + w + 4}V${base - pillarH}Z`;
  return d + dome(cx, base - pillarH - 4, w, h * 0.5);
}
function tower(cx: number, base: number, w: number, h: number) {
  const x1 = cx - w / 2;
  return (
    `M${x1} ${base}V${base - h}H${x1 + w}V${base}Z` +
    `M${x1 - 3} ${base - h}V${base - h - 3}H${x1 + w + 3}V${base - h}Z` +
    dome(cx, base - h - 3, w + 2, w * 0.95)
  );
}
function buildSkyline() {
  let d = `M0 ${SKY_H}V${WALL_TOP}H${SKY_W}V${SKY_H}Z`;
  for (let x = 0; x < SKY_W; x += 24) d += `M${x} ${WALL_TOP}V${WALL_TOP - 9}H${x + 13}V${WALL_TOP}Z`;
  d += tower(110, WALL_TOP, 30, 96) + tower(1090, WALL_TOP, 30, 96);
  d += tower(300, WALL_TOP, 20, 66) + tower(900, WALL_TOP, 20, 66);
  d += chhatri(205, WALL_TOP, 44, 74) + chhatri(405, WALL_TOP, 40, 64);
  d += chhatri(795, WALL_TOP, 40, 64) + chhatri(995, WALL_TOP, 44, 74);
  d += `M520 ${WALL_TOP}V98H680V${WALL_TOP}Z`;
  d += dome(600, 98, 104, 64) + dome(538, 98, 40, 28) + dome(662, 98, 40, 28);
  d += tower(468, WALL_TOP, 16, 100) + tower(732, WALL_TOP, 16, 100);
  return d;
}
export const SKYLINE_D = buildSkyline();

/* ------------------------------------------------------------------ inline script (runs before React) */

/**
 * Runs as soon as the loader's markup is parsed, independent of React:
 *  - records t = 0 for the timeline;
 *  - holds only the greeting if its font isn't ready: the greeting's animations stay paused, and release the moment the
 *    font loads, at most 1s after the 0.8s mark; the delay is recorded so the exit waits for it;
 *  - drives the arch from the page's real load progress: stages (HTML parsed, fonts, everything loaded, then the app's
 *    go-ahead) set a target that creeps on within each stage; the arch's own animations (which run on the compositor, and so keep moving while the main thread is busy) are set
 *    to chase it; each is also capped at its stage's ceiling, so a long freeze can't carry the arch past the real progress;
 *    it chases at an eased, capped speed, so the lining keeps moving evenly even while the main thread is busy; it is forced to finish a second before the cap. Once complete it plays the burst and sheen and
 *    fires 'damru:done';
 *  - the failsafe (the loader has no time limit; this is only for a connection that never finishes): at 60s, if the loader is still up, it runs the same doorway exit by itself (CSS only), so the cap holds even
 *    when React's JavaScript is still downloading; a last-resort release of the page and scrolling follows at 62s.
 */
export const LOADER_SCRIPT = `(function(){var w=window,d=document,h=d.documentElement,el=d.getElementById('damru-loader');w.__damruT0=performance.now();setTimeout(function(){var l=d.getElementById('damru-loader');if(!l||l.getAttribute('data-phase')!=='intro'||h.hasAttribute('data-game-wait'))return;var a=l.querySelector('[class*="arch"]'),aw=a?a.getBoundingClientRect().width:300;l.style.setProperty('--exit-scale',String(Math.min(60,Math.max(2,Math.hypot(w.innerWidth,w.innerHeight)*1.6/Math.max(aw,1)))));h.setAttribute('data-force-exit','');setTimeout(function(){l.style.display='none';h.removeAttribute('data-loader')},1050);},60000);setTimeout(function(){if(h.hasAttribute('data-game-wait'))return;h.removeAttribute('data-loader');},62000);if(el){var rm=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches,drv=[],ply=[],P=0,ST=0,SA=0,LT=performance.now(),dn=false,RT=-1,CE=-1,DL=0,FL=[.1,.3,.5,.85,1];function col(){var a=el.getAnimations?el.getAnimations({subtree:true}):[];a.forEach(function(x){var n=x.animationName||'';if(/^damru(Wedge|Spark)/.test(n)){x.pause();if(drv.indexOf(x)<0)drv.push(x)}else if(n==='damruSheen'||/burst/.test(n)){x.pause();if(ply.indexOf(x)<0)ply.push(x)}})}function stg(){var r=d.readyState;if(r==='complete')return w.__damruFinish?4:3;if(r==='interactive')return d.fonts&&d.fonts.status==='loaded'?2:1;return 0}function tick(n){if(dn)return;requestAnimationFrame(tick);var dt=Math.min(.1,(n-LT)/1e3);LT=n;var t=n-w.__damruT0;if(drv.length<4)col();var s=stg();if(s!==ST){ST=s;SA=n}var ce=s>=4?1:Math.min(.97,FL[s+1]);if(drv.length&&(ce!==CE||drv.length!==DL)){CE=ce;DL=drv.length;drv.forEach(function(x){x.effect.updateTiming({iterations:ce});if(x.playState==='finished'&&(+x.currentTime||0)/1e3<ce-.001)x.play()})}var f=FL[s],nx=FL[Math.min(4,s+1)],g=s>=4?1:f+(nx-f)*.7*(1-Math.exp(-(n-SA)/2500)),sp=.5;if(t>=(w.__damruForceAt||4e3)){g=1;sp=1.6}if(rm){g=1;sp=9}var cur=drv.length?(+drv[0].currentTime||0)/1e3:P,u=Math.max(0,Math.min((g-cur)*1.6,sp));if(rm)P=1;else if(drv.length){P=cur;if(g>=1&&1-P<.006)P=1;else if(Math.abs(u-RT)>.015){RT=u;drv.forEach(function(x){x.playbackRate=Math.max(u,.001);if(x.playState==='paused')x.play()})}}w.__damruP=P;if(P>=1&&g>=1){dn=true;drv.forEach(function(x){x.effect.updateTiming({iterations:1});x.pause();x.currentTime=1e3});w.__damruDone=n-w.__damruT0;ply.forEach(function(x){x.play()});w.dispatchEvent(new Event('damru:done'))}}requestAnimationFrame(tick)}if(!el||!d.fonts)return;var n=el.querySelector('[data-greet]'),F=(n&&getComputedStyle(n).fontFamily)||'"Rozha One", serif';if(F.indexOf('1em')!==0)F='1em '+F;var T='\\u0916\\u092E\\u094D\\u092E\\u093E \\u0918\\u0923\\u0940',t0=w.__damruT0,ok=function(){try{return d.fonts.check(F,T)}catch(e){return true}};if(ok())return;h.setAttribute('data-font-wait','');var done=false;function release(){if(done)return;done=true;var e=performance.now()-t0;h.removeAttribute('data-font-wait');h.setAttribute('data-greet-shift',String(Math.max(0,Math.round(e-800))));if(n&&n.getAnimations){n.getAnimations({subtree:true}).forEach(function(a){try{a.currentTime=Math.min(e,800)}catch(x){}})}}d.fonts.load(F,T).then(release,release);setTimeout(release,1800);})();`;
