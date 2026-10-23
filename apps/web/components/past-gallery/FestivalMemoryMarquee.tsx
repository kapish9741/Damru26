"use client";

import { useEffect, useRef } from "react";
import styles from "./FestivalMemoryMarquee.module.css";
import type { CSSVars } from "./cssVars";

/**
 * Stage size = the supplied artwork (marqueefinal/potlady.webp, 2170 x 725). Everything is placed on this grid and the
 * whole stage is scaled to the section width, so the woman, the pot, and the two ribbon lines stay registered at every size.
 */
const DESIGN_W = 2170;
const DESIGN_H = 725;
const NARROW_BELOW = 700;
const NARROW_SPAN = 900;
const NARROW_START = 380;

/** Photo slot width in design px (410px photo + 10px sand gap), and the time one full pass takes (seconds). */
const TILE_W = 420;
const STRIP_H = 330;
const TRAVEL_SECONDS = 45;

/**
 * The ribbon's gap, measured from marqueefinal/potlady.png: [x, top, bottom] every 10 design px.
 * Photos are mapped column-by-column into this band so they follow the ribbon's curve exactly.
 * The corridor CSS mask clips photos to stay strictly inside the ribbon lines.
 */
// prettier-ignore
const BAND = [
  440, 385, 418, 450, 396, 417, 460, 401, 401, 470, 393, 401,
  480, 388, 400, 490, 384, 400, 500, 380, 400, 510, 377, 403,
  520, 375, 408, 530, 374, 413, 540, 374, 420, 550, 374, 428,
  560, 376, 438, 570, 376, 447, 580, 378, 457, 590, 378, 466,
  600, 378, 476, 610, 379, 484, 620, 378, 491, 630, 378, 498,
  640, 376, 504, 650, 374, 508, 660, 371, 512, 670, 368, 516,
  680, 364, 518, 690, 359, 520, 700, 354, 521, 710, 349, 522,
  720, 343, 522, 730, 337, 522, 740, 331, 520, 750, 324, 520,
  760, 317, 519, 770, 310, 518, 780, 303, 516, 790, 296, 514,
  800, 290, 513, 810, 283, 512, 820, 278, 510, 830, 272, 508,
  840, 266, 508, 850, 262, 506, 860, 258, 506, 870, 254, 504,
  880, 250, 504, 890, 246, 504, 900, 244, 504, 910, 242, 504,
  920, 240, 504, 930, 238, 504, 940, 236, 506, 950, 236, 506,
  960, 235, 508, 970, 234, 510, 980, 234, 513, 990, 234, 516,
  1000, 235, 519, 1010, 236, 522, 1020, 236, 526, 1030, 238, 530,
  1040, 240, 534, 1050, 242, 540, 1060, 244, 545, 1070, 246, 550,
  1080, 248, 556, 1090, 251, 562, 1100, 254, 568, 1110, 258, 575,
  1120, 261, 581, 1130, 265, 587, 1140, 268, 594, 1150, 272, 600,
  1160, 276, 606, 1170, 280, 612, 1180, 284, 616, 1190, 288, 622,
  1200, 293, 626, 1210, 296, 632, 1220, 300, 636, 1230, 304, 640,
  1240, 307, 644, 1250, 310, 646, 1260, 314, 650, 1270, 316, 652,
  1280, 318, 656, 1290, 321, 658, 1300, 323, 660, 1310, 325, 661,
  1320, 326, 663, 1330, 328, 664, 1340, 330, 666, 1350, 330, 666,
  1360, 331, 666, 1370, 332, 667, 1380, 332, 668, 1390, 332, 667,
  1400, 332, 667, 1410, 332, 666, 1420, 331, 666, 1430, 330, 664,
  1440, 330, 662, 1450, 328, 661, 1460, 326, 659, 1470, 326, 656,
  1480, 324, 654, 1490, 321, 652, 1500, 318, 650, 1510, 316, 646,
  1520, 313, 644, 1530, 310, 640, 1540, 307, 637, 1550, 304, 634,
  1560, 300, 630, 1570, 296, 626, 1580, 292, 622, 1590, 286, 618,
  1600, 282, 614, 1610, 276, 610, 1620, 271, 606, 1630, 266, 602,
  1640, 260, 598, 1650, 253, 594, 1660, 247, 589, 1670, 240, 585,
  1680, 234, 580, 1690, 227, 576, 1700, 220, 572, 1710, 212, 567,
  1720, 206, 562, 1730, 198, 558, 1740, 190, 554, 1750, 184, 550,
  1760, 176, 546, 1770, 168, 542, 1780, 161, 538, 1790, 154, 533,
  1800, 146, 529, 1810, 140, 526, 1820, 134, 522, 1830, 127, 518,
  1840, 121, 515, 1850, 115, 511, 1860, 110, 508, 1870, 104, 504,
  1880, 99, 502, 1890, 94, 499, 1900, 90, 496, 1910, 86, 494,
  1920, 82, 492, 1930, 78, 489, 1940, 74, 487, 1950, 71, 486,
  1960, 68, 484, 1970, 64, 482, 1980, 62, 480, 1990, 60, 479,
  2000, 58, 478, 2010, 56, 478, 2020, 54, 478, 2030, 54, 478,
  2040, 52, 478, 2050, 52, 478, 2060, 51, 479, 2070, 51, 481,
  2080, 52, 483, 2090, 52, 486, 2100, 54, 488, 2110, 55, 492,
  2120, 57, 496, 2130, 60, 502, 2140, 62, 507, 2150, 66, 514,
  2160, 70, 522,
];
const BAND_X0 = BAND[0] ?? 440;
const BAND_X1 = BAND[BAND.length - 3] ?? 2160;
/** No extra padding needed — the corridor CSS mask is the hard clip. */
const BAND_PAD = 0;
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

  const PHOTO_GAP = 3;
  const slots = images.length + 1;
  for (let k = 0; k < slots; k++) {
    const img = images[k % images.length]!;
    const x = k * TILE_W;
    const w = TILE_W - PHOTO_GAP;
    // object-fit: cover, object-position: 50% 40%
    const scale = Math.max(w / img.naturalWidth, STRIP_H / img.naturalHeight);
    const sw = w / scale;
    const sh = STRIP_H / scale;
    const sx = (img.naturalWidth - sw) * 0.5;
    const sy = (img.naturalHeight - sh) * 0.4;
    ctx.drawImage(img, sx, sy, sw, sh, x, 0, w, STRIP_H);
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
        // Very subtle, slow sway: keeps the cloth feeling alive without distorting photos
        const rise = 0.6 * Math.sin(x * 0.006 - t * 0.5);
        const swell = 0.004 * Math.sin(x * 0.005 - t * 0.4) * (bottom - top) * 0.5;
        const y0 = top + rise - swell;
        const y1 = bottom + rise + swell;
        const drift = 0.4 * Math.sin(x * 0.007 - t * 0.6);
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
        <div className={styles.corridor}>
          <canvas ref={canvasRef} className={styles.flow} aria-hidden="true" />
        </div>
        <ul className="sr-only">
          {PHOTOS.map((photo) => (
            <li key={photo.src}>{photo.alt}</li>
          ))}
        </ul>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.art} src="/marqueefinal/potlady.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />
      </div>
    </div>
  );
}
