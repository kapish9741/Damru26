"use client";

import { useEffect, useRef } from "react";
import styles from "./FestivalMemoryMarquee.module.css";
import type { CSSVars } from "./cssVars";
import { shownChecker } from "@/lib/visibility";

/**
 * Stage size = the supplied artwork (marqueefinal/potlady.webp, 2164 x 727). Everything is placed on this grid and the
 * whole stage is scaled to the section width, so the woman, the pot, and the two ribbon lines stay registered at every size.
 */
const DESIGN_W = 2170;
const DESIGN_H = 725;
const NARROW_BELOW = 700;
const NARROW_SPAN = 900;
const NARROW_START = 380;

/** Photo slot width in design px (matches 3:2 landscape photos, STRIP_H * 1.5 = 510), and the time one full pass takes (seconds). */
const TILE_W = 510;
const STRIP_H = 340;
const TRAVEL_SECONDS = 75;

/**
 * The ribbon's gap, measured from marqueefinal/potlady.png: [x, top, bottom] every 10 design px.
 * Photos are mapped column-by-column into this band so they follow the ribbon's curve exactly.
 * The corridor CSS mask clips photos to stay strictly inside the ribbon lines.
 */
// prettier-ignore
const BAND = [
  430, 266, 301, 440, 266, 305, 450, 267, 311, 460, 268, 317,
  470, 268, 324, 480, 269, 332, 490, 269, 340, 500, 269, 349,
  510, 268, 358, 520, 267, 366, 530, 266, 374, 540, 264, 381,
  550, 262, 387, 560, 259, 393, 570, 256, 399, 580, 253, 404,
  590, 249, 408, 600, 246, 412, 610, 242, 416, 620, 237, 419,
  630, 233, 422, 640, 229, 425, 650, 224, 427, 660, 220, 429,
  670, 215, 431, 680, 211, 433, 690, 206, 434, 700, 202, 435,
  710, 198, 435, 720, 194, 436, 730, 191, 436, 740, 187, 436,
  750, 184, 436, 760, 181, 436, 770, 179, 436, 780, 176, 437,
  790, 174, 436, 800, 172, 436, 810, 170, 437, 820, 168, 437,
  830, 166, 437, 840, 165, 438, 850, 163, 439, 860, 162, 439,
  870, 161, 440, 880, 160, 441, 890, 160, 443, 900, 159, 444,
  910, 158, 445, 920, 158, 447, 930, 158, 449, 940, 158, 450,
  950, 158, 452, 960, 158, 454, 970, 159, 456, 980, 159, 459,
  990, 160, 461, 1000, 160, 463, 1010, 161, 466, 1020, 162, 469,
  1030, 163, 472, 1040, 164, 474, 1050, 166, 477, 1060, 167, 480,
  1070, 168, 482, 1080, 170, 485, 1090, 171, 488, 1100, 173, 490,
  1110, 174, 493, 1120, 176, 496, 1130, 177, 498, 1140, 179, 501,
  1150, 180, 503, 1160, 182, 506, 1170, 183, 508, 1180, 184, 510,
  1190, 186, 512, 1200, 187, 514, 1210, 188, 516, 1220, 189, 517,
  1230, 190, 519, 1240, 191, 520, 1250, 192, 521, 1260, 193, 523,
  1270, 193, 524, 1280, 194, 524, 1290, 194, 525, 1300, 195, 526,
  1310, 195, 526, 1320, 196, 527, 1330, 196, 527, 1340, 196, 527,
  1350, 196, 527, 1360, 196, 526, 1370, 195, 526, 1380, 195, 525,
  1390, 195, 524, 1400, 194, 524, 1410, 193, 523, 1420, 193, 522,
  1430, 192, 521, 1440, 192, 520, 1450, 191, 518, 1460, 190, 517,
  1470, 189, 516, 1480, 188, 514, 1490, 187, 513, 1500, 185, 511,
  1510, 184, 509, 1520, 183, 508, 1530, 181, 506, 1540, 180, 504,
  1550, 178, 502, 1560, 177, 500, 1570, 175, 498, 1580, 173, 496,
  1590, 171, 494, 1600, 170, 492, 1610, 168, 490, 1620, 166, 488,
  1630, 163, 486, 1640, 161, 484, 1650, 159, 482, 1660, 157, 479,
  1670, 155, 477, 1680, 153, 475, 1690, 150, 473, 1700, 148, 470,
  1710, 145, 468, 1720, 143, 466, 1730, 141, 464, 1740, 138, 462,
  1750, 135, 459, 1760, 133, 457, 1770, 130, 455, 1780, 127, 453,
  1790, 125, 451, 1800, 122, 449, 1810, 119, 446, 1820, 116, 444,
  1830, 113, 442, 1840, 111, 440, 1850, 107, 438, 1860, 105, 436,
  1870, 102, 435, 1880, 98, 433, 1890, 96, 431, 1900, 92, 429,
  1910, 90, 428, 1920, 87, 426, 1930, 84, 425, 1940, 81, 424,
  1950, 78, 422, 1960, 75, 421, 1970, 73, 420, 1980, 70, 419,
  1990, 68, 418, 2000, 65, 418, 2010, 64, 417, 2020, 62, 417,
  2030, 60, 417, 2040, 59, 417, 2050, 57, 417, 2060, 56, 417,
  2070, 55, 418, 2080, 55, 419, 2090, 55, 421, 2100, 55, 423,
  2110, 56, 425, 2120, 58, 428, 2130, 59, 432, 2140, 61, 437,
  2150, 63, 450,
];
const BAND_X0 = BAND[0] ?? 430;
const BAND_X1 = BAND[BAND.length - 3] ?? 2150;
/** No extra padding needed — the corridor CSS mask is the hard clip. */
const BAND_PAD = 0;
/** Width of one drawn column, in design px. */
const COLUMN = 6;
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
    // Cover tile slot fully so no black or transparent bars appear top/bottom
    const scale = Math.max(w / img.naturalWidth, STRIP_H / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = x + (w - dw) * 0.5;
    const dy = (STRIP_H - dh) * 0.5;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, dx, dy, dw, dh);
  }
  return canvas;
}

/** Photographs from past Damru editions curated with high-energy fest and dance highlights. */
const PHOTOS = [
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (2).webp", alt: "Damru festival stage dance troupe in black" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (10).webp", alt: "Royal couture fashion show on the main stage" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (4).webp", alt: "Synchronized white costume dance troupe" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (15).webp", alt: "Concert performer with purple confetti blast" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (6).webp", alt: "Outdoor street breakdance battle freeze" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (17).webp", alt: "Traditional Rajasthani Nagada drum and flute artists" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (1).webp", alt: "High energy stage dancers in green and black" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (18).webp", alt: "Golden confetti explosion on concert main stage" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (6).webp", alt: "Dynamic street play Nukkad Natak group choreography" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (7).webp", alt: "Street hip-hop dance circle with cheering crowd" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (12).webp", alt: "IKTARA live concert vocalist on stage" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025.webp", alt: "Dancers celebrating on stage with arms raised" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (18).webp", alt: "Classical Indian sitar and tabla musical recital" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Photo Nov 30 2025 (2).webp", alt: "Rockstar facing thousands in the roaring arena" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (13).webp", alt: "RIYA live concert stage performance" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (14).webp", alt: "Night concert crowd dancing under the lights" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (9).webp", alt: "Fashion models walking the outdoor runway" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (23).webp", alt: "IPL mock auction bidding session" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (11).webp", alt: "Damru festival trophy award ceremony" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (20).webp", alt: "BGMI e-sports tournament gaming room" },
  { src: "/pastglory/pastgalleryimages/m/Damru Day 2 Nov 30 2025 (16).webp", alt: "Singer with starfield galaxy visuals" },
  { src: "/pastglory/pastgalleryimages/m/Damru Fest 2.0 Nov 29 2025 (5).webp", alt: "Street theatre lead actor performing" },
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
    // the strip has its own clock, which stops while the page is scrolling, so it resumes without a jump
    let clock = 0;
    let lastNow = 0;
    let lastScroll = -Infinity;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // canvas buffer matches the on-screen size of the scaled stage, so the photos stay sharp
    const resizeCanvas = () => {
      const k = scale * Math.min(1.5, window.devicePixelRatio || 1);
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
      const t = reduceMotion ? 0 : clock / 1000;
      const offset = ((t / TRAVEL_SECONDS) * loop) % loop;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.imageSmoothingQuality = "high";

      const FADE_IN_X0 = 460;
      const FADE_IN_X1 = 660;
      const FADE_OUT_X0 = 1980;
      const FADE_OUT_X1 = 2110;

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

        const [top, bottom] = bandAt(x + COLUMN / 2);
        // Very subtle, slow sway: keeps the cloth feeling alive without distorting photos
        const rise = 0.5 * Math.sin(x * 0.006 - t * 0.5);
        const swell = 0.003 * Math.sin(x * 0.005 - t * 0.4) * (bottom - top) * 0.5;
        const y0 = top + rise - swell;
        const y1 = bottom + rise + swell;
        const drift = 0.3 * Math.sin(x * 0.007 - t * 0.6);
        const from = stripAt(x) + drift;
        const span = stripAt(x + COLUMN) - stripAt(x);
        let u = (from - offset) % loop;
        if (u < 0) u += loop;
        ctx.drawImage(strip, u * STRIP_RES, 0, span * STRIP_RES, STRIP_H * STRIP_RES, x, y0, COLUMN + 0.75, y1 - y0);
      }
      ctx.globalAlpha = 1;
    };

    // a pinned gallery stays "on screen" for the IntersectionObserver while hidden under the next page: skip drawing then
    const isShown = shownChecker(el);
    // The cloth drifts slowly (75 s per lap), so it is drawn at 30 fps, and not at all while the page is being
    // scrolled: redrawing ~280 slices competes with the scroll for the frame, and at this speed nobody can tell it
    // paused. The strip's own clock stops with it, so it carries on from the same spot.
    let lastDraw = -Infinity;
    const tick = (now: number) => {
      const dt = Math.min(100, now - (lastNow || now));
      lastNow = now;
      const scrolling = now - lastScroll < 160;
      if (!scrolling) {
        clock += dt;
        if (now - lastDraw >= 30) {
          lastDraw = now;
          if (isShown(now)) draw(now);
        }
      }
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
      window.removeEventListener("scroll", onScroll);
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
        <img className={styles.art} src="/marqueefinal/potladyfinal2.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />
      </div>
    </div>
  );
}
