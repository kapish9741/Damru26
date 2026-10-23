"use client";

import { useEffect, useRef } from "react";
import styles from "./FestivalMemoryMarquee.module.css";
import type { CSSVars } from "./cssVars";

/**
 * Stage size = the supplied artwork (marqueefinal/potlady.webp, 2164 x 727). Everything is placed on this grid and the
 * whole stage is scaled to the section width, so the woman, the pot, and the two ribbon lines stay registered at every size.
 */
const DESIGN_W = 2164;
const DESIGN_H = 727;
const NARROW_BELOW = 700;
const NARROW_SPAN = 900;
const NARROW_START = 380;

/** Photo slot width in design px (410px photo + 10px sand gap), and the time one full pass takes (seconds). */
const TILE_W = 420;
const STRIP_H = 340;
const TRAVEL_SECONDS = 45;

/**
 * The ribbon's gap, measured from marqueefinal/potlady.png: [x, top, bottom] every 10 design px.
 * Photos are mapped column-by-column into this band so they follow the ribbon's curve exactly.
 * The corridor CSS mask clips photos to stay strictly inside the ribbon lines.
 */
// prettier-ignore
const BAND = [
  430, 287, 328, 440, 284, 330, 450, 283, 333, 460, 282, 337,
  470, 282, 342, 480, 282, 348, 490, 281, 356, 500, 281, 364,
  510, 280, 374, 520, 279, 384, 530, 277, 394, 540, 275, 403,
  550, 273, 412, 560, 270, 419, 570, 267, 426, 580, 263, 432,
  590, 260, 438, 600, 256, 443, 610, 251, 447, 620, 247, 451,
  630, 242, 454, 640, 238, 457, 650, 233, 460, 660, 228, 462,
  670, 224, 463, 680, 220, 465, 690, 215, 466, 700, 211, 466,
  710, 207, 467, 720, 203, 467, 730, 199, 467, 740, 195, 467,
  750, 192, 467, 760, 189, 467, 770, 186, 466, 780, 183, 467,
  790, 180, 466, 800, 178, 467, 810, 176, 467, 820, 174, 467,
  830, 172, 467, 840, 170, 468, 850, 168, 468, 860, 167, 469,
  870, 165, 470, 880, 164, 471, 890, 163, 472, 900, 162, 473,
  910, 162, 475, 920, 161, 476, 930, 161, 478, 940, 160, 480,
  950, 160, 482, 960, 160, 484, 970, 160, 486, 980, 161, 488,
  990, 161, 491, 1000, 161, 493, 1010, 162, 496, 1020, 163, 499,
  1030, 164, 502, 1040, 165, 504, 1050, 166, 508, 1060, 167, 511,
  1070, 168, 514, 1080, 169, 517, 1090, 171, 520, 1100, 172, 523,
  1110, 174, 526, 1120, 175, 529, 1130, 177, 531, 1140, 178, 534,
  1150, 179, 537, 1160, 181, 540, 1170, 182, 542, 1180, 183, 545,
  1190, 185, 547, 1200, 186, 549, 1210, 187, 551, 1220, 188, 553,
  1230, 189, 554, 1240, 190, 556, 1250, 191, 557, 1260, 192, 558,
  1270, 192, 560, 1280, 193, 561, 1290, 193, 562, 1300, 194, 562,
  1310, 194, 563, 1320, 194, 563, 1330, 194, 564, 1340, 195, 564,
  1350, 195, 564, 1360, 194, 564, 1370, 194, 564, 1380, 194, 564,
  1390, 194, 564, 1400, 193, 563, 1410, 192, 563, 1420, 192, 562,
  1430, 191, 561, 1440, 190, 561, 1450, 189, 560, 1460, 188, 559,
  1470, 187, 558, 1480, 186, 557, 1490, 185, 556, 1500, 184, 554,
  1510, 182, 553, 1520, 181, 552, 1530, 179, 550, 1540, 178, 549,
  1550, 176, 547, 1560, 174, 546, 1570, 173, 544, 1580, 171, 542,
  1590, 169, 540, 1600, 167, 539, 1610, 165, 537, 1620, 163, 535,
  1630, 161, 533, 1640, 159, 531, 1650, 157, 529, 1660, 155, 527,
  1670, 152, 525, 1680, 150, 523, 1690, 148, 521, 1700, 145, 519,
  1710, 143, 517, 1720, 140, 515, 1730, 138, 513, 1740, 135, 511,
  1750, 132, 508, 1760, 130, 506, 1770, 127, 504, 1780, 125, 502,
  1790, 122, 500, 1800, 119, 498, 1810, 116, 496, 1820, 113, 493,
  1830, 111, 491, 1840, 108, 489, 1850, 105, 487, 1860, 102, 485,
  1870, 99, 483, 1880, 96, 481, 1890, 93, 479, 1900, 90, 478,
  1910, 87, 476, 1920, 84, 474, 1930, 81, 472, 1940, 79, 471,
  1950, 76, 469, 1960, 73, 468, 1970, 71, 466, 1980, 69, 465,
  1990, 67, 464, 2000, 65, 463, 2010, 63, 462, 2020, 61, 461,
  2030, 60, 461, 2040, 59, 461, 2050, 58, 461, 2060, 57, 461,
  2070, 56, 461, 2080, 56, 462, 2090, 57, 463, 2100, 58, 465,
  2110, 59, 467, 2120, 60, 470, 2130, 62, 474, 2140, 65, 481,
  2150, 63, 504,
];
const BAND_X0 = BAND[0] ?? 430;
const BAND_X1 = BAND[BAND.length - 3] ?? 2150;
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

      const FADE_IN_X0 = 430;
      const FADE_IN_X1 = 700;
      const FADE_OUT_X0 = 2050;
      const FADE_OUT_X1 = 2150;

      for (let x = BAND_X0; x < BAND_X1; x += COLUMN) {
        let alpha = 1;
        if (x < FADE_IN_X1) {
          const s = Math.max(0, Math.min(1, (x - FADE_IN_X0) / (FADE_IN_X1 - FADE_IN_X0)));
          alpha = s * s * (3 - 2 * s);
        } else if (x > FADE_OUT_X0) {
          const s = Math.max(0, Math.min(1, (FADE_OUT_X1 - x) / (FADE_OUT_X1 - FADE_OUT_X0)));
          alpha = s * s * (3 - 2 * s);
        }
        if (alpha <= 0.005) continue;
        ctx.globalAlpha = alpha;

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
      ctx.globalAlpha = 1;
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
