"use client";

import { useEffect, useRef } from "react";
import styles from "./FestivalMemoryMarquee.module.css";
import type { CSSVars } from "./cssVars";

/**
 * Stage size = the supplied artwork (potladies2.png, 2170 x 725). Everything is placed on this grid and the whole stage is
 * scaled to the section width, so the women, the ribbons and the photo path stay registered at every size.
 */
const DESIGN_W = 2170;
const DESIGN_H = 725;
const NARROW_BELOW = 700;
const NARROW_SPAN = 900;
const NARROW_START = 380;

/** Photo slot width in design px (410px photo + 10px sand gap), and the time one full pass takes (seconds). */
const TILE_W = 420;
const STRIP_H = 330;
const TRAVEL_SECONDS = 60;

/**
 * The ribbon's gap, measured from its mask (corridor-wide2.webp; it now starts inside the pot's mouth): [x, top, bottom] every 10 design px, lightly smoothed.
 * The photos are mapped into this band column by column, so they follow every curve and swell as the ribbon widens.
 */
// prettier-ignore
const BAND = [
  475, 367, 369, 485, 364, 372, 495, 360, 376, 505, 356, 381, 515, 352, 385, 525, 349, 389, 535, 347, 393, 545,
  345, 396, 555, 344, 399, 565, 342, 403, 575, 338, 406, 585, 334, 409, 595, 330, 414, 605, 327, 418, 615, 324,
  423, 625, 321, 428, 635, 319, 433, 645, 317, 439, 655, 316, 445, 665, 315, 452, 675, 314, 458, 685, 314, 465,
  695, 314, 471, 705, 315, 478, 715, 316, 485, 725, 318, 491, 735, 320, 497, 745, 323, 503, 755, 326, 509, 765,
  329, 514, 775, 333, 520, 785, 337, 525, 795, 341, 529, 805, 346, 533, 815, 351, 538, 825, 355, 541, 835, 360,
  545, 845, 365, 548, 855, 369, 551, 865, 373, 553, 875, 376, 556, 885, 379, 558, 895, 382, 560, 905, 385, 562,
  915, 387, 563, 925, 389, 564, 935, 391, 564, 945, 392, 565, 955, 393, 565, 965, 393, 566, 975, 393, 566, 985,
  392, 566, 995, 391, 565, 1005, 390, 564, 1015, 388, 564, 1025, 387, 563, 1035, 385, 561, 1045, 381, 560,
  1055, 379, 558, 1065, 375, 556, 1075, 372, 554, 1085, 369, 551, 1095, 365, 548, 1105, 361, 546, 1115, 357,
  542, 1125, 353, 539, 1135, 349, 536, 1145, 345, 532, 1155, 340, 529, 1165, 336, 525, 1175, 332, 522, 1185,
  327, 518, 1195, 322, 514, 1205, 318, 510, 1215, 313, 507, 1225, 308, 503, 1235, 303, 500, 1245, 298, 496,
  1255, 293, 494, 1265, 289, 491, 1275, 285, 489, 1285, 281, 486, 1295, 277, 485, 1305, 274, 483, 1315, 270,
  483, 1325, 267, 482, 1335, 265, 481, 1345, 263, 481, 1355, 261, 481, 1365, 259, 483, 1375, 258, 483, 1385,
  257, 485, 1395, 255, 487, 1405, 255, 488, 1415, 255, 490, 1425, 254, 492, 1435, 254, 495, 1445, 254, 498,
  1455, 255, 501, 1465, 255, 504, 1475, 256, 507, 1485, 257, 511, 1495, 259, 514, 1505, 260, 518, 1515, 261,
  522, 1525, 263, 525, 1535, 264, 529, 1545, 265, 533, 1555, 267, 536, 1565, 268, 540, 1575, 269, 543, 1585,
  270, 546, 1595, 271, 549, 1605, 272, 551, 1615, 271, 554, 1625, 271, 556, 1635, 271, 558, 1645, 270, 560,
  1655, 270, 561, 1665, 269, 562, 1675, 267, 563, 1685, 266, 563, 1695, 264, 564, 1705, 262, 564, 1715, 259,
  564, 1725, 257, 564, 1735, 254, 563, 1745, 251, 562, 1755, 248, 561, 1765, 245, 559, 1775, 242, 557, 1785,
  238, 555, 1795, 234, 553, 1805, 230, 550, 1815, 226, 547, 1825, 221, 543, 1835, 216, 540, 1845, 212, 536,
  1855, 207, 531, 1865, 201, 527, 1875, 196, 523, 1885, 191, 518, 1895, 186, 513, 1905, 180, 509, 1915, 175,
  504, 1925, 169, 499, 1935, 163, 493, 1945, 157, 488, 1955, 152, 483, 1965, 145, 478, 1975, 139, 472, 1985,
  133, 467, 1995, 127, 462, 2005, 121, 457, 2015, 115, 452, 2025, 110, 447, 2035, 104, 442, 2045, 99, 437,
  2055, 93, 432, 2065, 89, 428, 2075, 84, 424, 2085, 79, 420, 2095, 75, 417, 2105, 72, 414, 2115, 68, 411,
  2125, 65, 408, 2135, 62, 406, 2145, 60, 403, 2155, 58, 401, 2165, 57, 400, 2169, 57, 399,
];
const BAND_X0 = BAND[0] ?? 476;
const BAND_X1 = BAND[BAND.length - 3] ?? 2169;
/** Photos reach this far past the mask on both sides, so the ripple never uncovers the ribbon's edge. */
const BAND_PAD = 12;
/** Width of one drawn column, in design px. */
const COLUMN = 3;
/** Resolution of the prepared photo strip, relative to design px. */
const STRIP_RES = 1.6;

/** Top and bottom of the ribbon's gap at design x, linearly interpolated between samples. */
function bandAt(x: number): [number, number] {
  const n = BAND.length / 3;
  const pos = Math.min(n - 1, Math.max(0, (x - BAND_X0) / 10));
  const i = Math.min(n - 2, Math.floor(pos));
  const f = pos - i;
  const t0 = BAND[i * 3 + 1] ?? 0;
  const b0 = BAND[i * 3 + 2] ?? 0;
  const t1 = BAND[i * 3 + 4] ?? t0;
  const b1 = BAND[i * 3 + 5] ?? b0;
  return [t0 + (t1 - t0) * f, b0 + (b1 - b0) * f];
}

/**
 * The band the photos are drawn into, per design x. It follows the ribbon exactly for most of the way; towards the end,
 * where the ribbon climbs steeply, it rides a smoothed centre line instead (and grows just enough to still cover the gap),
 * so the photos stay upright and readable. The ribbon's own mask still clips them to the exact curve.
 */
const FLATTEN_FROM = 1450;
const FLATTEN_MAX = 0.7;
const FLATTEN_WINDOW = 320;
const [DRAW_TOP, DRAW_BOTTOM] = (() => {
  const n = Math.ceil(BAND_X1 - BAND_X0) + 1;
  const centre = new Float64Array(n);
  const half = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const [top, bottom] = bandAt(BAND_X0 + i);
    centre[i] = (top + bottom) / 2;
    half[i] = (bottom - top) / 2;
  }
  // running mean of the centre line (prefix sums), clamped at the ends
  const sum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) sum[i + 1] = (sum[i] ?? 0) + (centre[i] ?? 0);
  const top = new Float64Array(n);
  const bottom = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - FLATTEN_WINDOW);
    const b = Math.min(n, i + FLATTEN_WINDOW + 1);
    const smooth = ((sum[b] ?? 0) - (sum[a] ?? 0)) / (b - a);
    const s = Math.min(1, Math.max(0, (BAND_X0 + i - FLATTEN_FROM) / (BAND_X1 - FLATTEN_FROM)));
    const w = FLATTEN_MAX * s * s * (3 - 2 * s);
    const c = centre[i] ?? 0;
    const mid = c + (smooth - c) * w;
    const reach = (half[i] ?? 0) + Math.abs(mid - c);
    top[i] = mid - reach;
    bottom[i] = mid + reach;
  }
  return [top, bottom];
})();

function drawBandAt(x: number): [number, number] {
  const i = Math.min(DRAW_TOP.length - 1, Math.max(0, Math.round(x - BAND_X0)));
  return [DRAW_TOP[i] ?? 0, DRAW_BOTTOM[i] ?? 0];
}

/**
 * Where along the photo strip each design x sits. The strip advances more slowly where the ribbon is taller, so every
 * photo keeps its proportions and grows as the ribbon opens out (and stays compact near the pot).
 */
const MIN_FLOW_HEIGHT = 150;
const STRIP_AT = (() => {
  const n = Math.ceil(BAND_X1 - BAND_X0) + COLUMN + 2;
  const u = new Float64Array(n);
  for (let i = 1; i < n; i++) {
    const [top, bottom] = bandAt(BAND_X0 + i - 0.5);
    u[i] = (u[i - 1] ?? 0) + STRIP_H / Math.max(MIN_FLOW_HEIGHT, bottom - top + BAND_PAD * 2);
  }
  return u;
})();

/** Strip position for design x, interpolated. */
function stripAt(x: number): number {
  const p = Math.min(STRIP_AT.length - 1, Math.max(0, x - BAND_X0));
  const i = Math.min(STRIP_AT.length - 2, Math.floor(p));
  const a = STRIP_AT[i] ?? 0;
  const b = STRIP_AT[i + 1] ?? a;
  return a + (b - a) * (p - i);
}

/** Lays the photos edge to edge on one strip (one full loop plus one extra slot, so no column ever crosses the end). */
function buildStrip(images: HTMLImageElement[]): HTMLCanvasElement | null {
  const loop = images.length * TILE_W;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((loop + TILE_W) * STRIP_RES);
  // (one extra slot is plenty: a column never spans more than STRIP_H / MIN_FLOW_HEIGHT * COLUMN of strip)
  canvas.height = Math.ceil(STRIP_H * STRIP_RES);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(STRIP_RES, STRIP_RES);
  ctx.imageSmoothingQuality = "high";

  const slots = images.length + 1;
  for (let k = 0; k < slots; k++) {
    const img = images[k % images.length]!;
    const x = k * TILE_W;
    const w = TILE_W - 10;
    // object-fit: cover, object-position: 50% 40%
    const scale = Math.max(w / img.naturalWidth, STRIP_H / img.naturalHeight);
    const sw = w / scale;
    const sh = STRIP_H / scale;
    const sx = (img.naturalWidth - sw) * 0.5;
    const sy = (img.naturalHeight - sh) * 0.4;
    ctx.drawImage(img, sx, sy, sw, sh, x, 0, w, STRIP_H);
    // the sand gap, shaded like a raised strip: light across its middle, darker at both edges
    const g = ctx.createLinearGradient(x + w, 0, x + TILE_W, 0);
    g.addColorStop(0, "rgba(120, 60, 0, 0.35)");
    g.addColorStop(0.5, "rgba(255, 240, 190, 0.45)");
    g.addColorStop(1, "rgba(120, 60, 0, 0.3)");
    ctx.fillStyle = g;
    ctx.fillRect(x + w, 0, 10, STRIP_H);
  }
  return canvas;
}

/** Photographs, all real festival images from public/festimages. Each is shown once per pass. */
const PHOTOS = [
  { src: "/festimages/web/Pasted 21-10-2026 at 10.19.06.webp", alt: "Festival crowd cheering with raised hands" },
  { src: "/festimages/web/Pasted 21-10-2026 at 10.19.14.webp", alt: "Dancers in orange costumes on a lit stage" },
  { src: "/festimages/web/Pasted 21-10-2026 at 10.19.23.webp", alt: "Crowd dancing under purple stage lights" },
  { src: "/festimages/web/Pasted 21-10-2026 at 10.19.40.webp", alt: "Audience in a blue-lit concert hall" },
  { src: "/festimages/web/Pasted 21-10-2026 at 10.19.49.webp", alt: "Silhouetted crowd with hands raised before a bright stage" },
  { src: "/festimages/web/Pasted 21-10-2026 at 10.19.59.webp", alt: "Stage performers under red and pink lights" },
];


/**
 * FestivalMemoryMarquee
 *
 * Fixed artwork: the women, the pot and the two ribbons. Moving layer: the photographs pour out of the pot and flow left to
 * right along the gap between the ribbons. They are drawn column by column into the gap's own top and bottom, so they bend
 * through every curve, start narrow at the pot and open out as the ribbon widens, while a slow travelling ripple keeps the
 * cloth alive. The ribbon mask still clips them, so the edges stay exactly on the artwork.
 */
export default function FestivalMemoryMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!el || !canvas || !ctx) return;

    let scale = 0.66;
    let strip: HTMLCanvasElement | null = null;
    let frame = 0;
    let visible = false;
    let alive = true;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = PHOTOS.length * TILE_W;
    const start = performance.now();

    // canvas buffer matches the on-screen size of the scaled stage, so the photos stay sharp
    const resizeCanvas = () => {
      const k = scale * Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(DESIGN_W * k);
      const h = Math.round(DESIGN_H * k);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      return k;
    };

    const draw = (now: number) => {
      if (!strip) return;
      const k = resizeCanvas();
      const t = reduceMotion ? 0 : (now - start) / 1000;
      const offset = ((t / TRAVEL_SECONDS) * loop) % loop;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.imageSmoothingQuality = "high";

      for (let x = BAND_X0; x < BAND_X1; x += COLUMN) {
        const [top, bottom] = drawBandAt(x + COLUMN / 2);
        // a gentle, slow sway travels down the ribbon: enough to feel like cloth, small enough to keep the photos clear
        const rise = 2.2 * Math.sin(x * 0.008 - t * 0.9) + 0.8 * Math.sin(x * 0.019 + t * 0.6);
        const swell = 0.012 * Math.sin(x * 0.006 - t * 0.7) * (bottom - top) * 0.5;
        const y0 = top - BAND_PAD + rise - swell;
        const y1 = bottom + BAND_PAD + rise + swell;
        const drift = 1.5 * Math.sin(x * 0.007 - t * 0.8);
        const from = stripAt(x) + drift;
        const span = stripAt(x + COLUMN) - stripAt(x);
        let u = (from - offset) % loop;
        if (u < 0) u += loop;
        ctx.drawImage(strip, u * STRIP_RES, 0, span * STRIP_RES, STRIP_H * STRIP_RES, x, y0, COLUMN + 0.75, y1 - y0);
      }
    };

    const tick = (now: number) => {
      draw(now);
      frame = visible && !reduceMotion ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (!frame && strip) frame = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const w = entry.contentRect.width;
      const narrow = w < NARROW_BELOW;
      scale = narrow ? w / NARROW_SPAN : w / DESIGN_W;
      el.style.setProperty("--s", String(scale));
      el.style.setProperty("--ox", `${narrow ? -NARROW_START * scale : 0}px`);
      if (strip) draw(performance.now());
    });
    ro.observe(el);

    // only animate while the marquee is on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) run();
    });
    io.observe(el);

    Promise.all(
      PHOTOS.map(
        (p) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.decoding = "async";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = p.src;
          }),
      ),
    )
      .then((images) => {
        if (!alive) return;
        strip = buildStrip(images);
        draw(performance.now());
        if (visible) run();
      })
      .catch(() => {
        /* a photo failed to load: the sand-gold ribbon simply shows on its own */
      });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
    };
  }, []);


  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      aria-label="Photographic highlights from past Damru editions"
      style={{ "--design-h": DESIGN_H } as CSSVars}
    >
      <div className={styles.stage}>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.bg} src="/marqueenew/background-blue.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />

        <div className={styles.corridor}>
          <canvas ref={canvasRef} className={styles.flow} aria-hidden="true" />
        </div>
        <ul className="sr-only">
          {PHOTOS.map((photo) => (
            <li key={photo.src}>{photo.alt}</li>
          ))}
        </ul>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.art} src="/marqueenew/potladies3-wide2.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />
      </div>
    </div>
  );
}
