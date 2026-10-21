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
 * The ribbon's gap, measured from its mask (corridor-wide.webp): [x, top, bottom] every 10 design px, lightly smoothed.
 * The photos are mapped into this band column by column, so they follow every curve and swell as the ribbon widens.
 */
// prettier-ignore
const BAND = [
  556, 373, 400, 566, 353, 403, 576, 338, 406, 586, 334, 410, 596, 330, 414, 606, 327, 419, 616, 324, 423, 626,
  321, 428, 636, 319, 434, 646, 317, 440, 656, 316, 446, 666, 314, 452, 676, 314, 459, 686, 314, 465, 696, 314,
  472, 706, 315, 479, 716, 316, 485, 726, 318, 492, 736, 320, 498, 746, 323, 504, 756, 326, 510, 766, 329, 515,
  776, 333, 520, 786, 338, 525, 796, 342, 529, 806, 347, 534, 816, 351, 538, 826, 356, 542, 836, 361, 545, 846,
  365, 548, 856, 369, 551, 866, 373, 554, 876, 376, 556, 886, 380, 558, 896, 383, 560, 906, 385, 562, 916, 387,
  563, 926, 389, 564, 936, 391, 565, 946, 392, 565, 956, 393, 566, 966, 393, 566, 976, 393, 566, 986, 392, 566,
  996, 391, 565, 1006, 390, 564, 1016, 388, 563, 1026, 386, 562, 1036, 384, 561, 1046, 381, 560, 1056, 378,
  558, 1066, 375, 556, 1076, 372, 553, 1086, 368, 551, 1096, 364, 548, 1106, 360, 545, 1116, 357, 542, 1126,
  353, 539, 1136, 348, 536, 1146, 344, 532, 1156, 340, 529, 1166, 336, 525, 1176, 331, 521, 1186, 327, 517,
  1196, 322, 514, 1206, 317, 510, 1216, 312, 506, 1226, 307, 503, 1236, 302, 499, 1246, 297, 496, 1256, 293,
  493, 1266, 289, 491, 1276, 284, 488, 1286, 280, 486, 1296, 277, 485, 1306, 273, 483, 1316, 270, 483, 1326,
  267, 482, 1336, 265, 481, 1346, 263, 481, 1356, 261, 482, 1366, 259, 482, 1376, 258, 484, 1386, 256, 485,
  1396, 255, 487, 1406, 255, 489, 1416, 255, 490, 1426, 254, 493, 1436, 254, 495, 1446, 254, 498, 1456, 255,
  501, 1466, 255, 504, 1476, 256, 508, 1486, 258, 511, 1496, 259, 515, 1506, 260, 518, 1516, 261, 522, 1526,
  263, 526, 1536, 264, 529, 1546, 266, 533, 1556, 267, 536, 1566, 268, 540, 1576, 269, 543, 1586, 270, 546,
  1596, 271, 549, 1606, 271, 552, 1616, 272, 554, 1626, 271, 556, 1636, 271, 558, 1646, 270, 560, 1656, 269,
  561, 1666, 268, 562, 1676, 267, 563, 1686, 265, 563, 1696, 263, 564, 1706, 261, 564, 1716, 259, 564, 1726,
  256, 564, 1736, 254, 563, 1746, 251, 562, 1756, 248, 561, 1766, 245, 559, 1776, 241, 557, 1786, 237, 555,
  1796, 233, 552, 1806, 229, 549, 1816, 225, 546, 1826, 221, 543, 1836, 216, 539, 1846, 211, 535, 1856, 206,
  531, 1866, 201, 527, 1876, 196, 522, 1886, 191, 518, 1896, 185, 513, 1906, 180, 508, 1916, 174, 503, 1926,
  168, 498, 1936, 162, 493, 1946, 157, 488, 1956, 151, 483, 1966, 145, 477, 1976, 139, 472, 1986, 133, 467,
  1996, 127, 461, 2006, 121, 456, 2016, 115, 451, 2026, 109, 446, 2036, 104, 441, 2046, 98, 437, 2056, 93, 432,
  2066, 88, 428, 2076, 83, 424, 2086, 79, 420, 2096, 75, 417, 2106, 71, 413, 2116, 68, 410, 2126, 65, 408,
  2136, 62, 405, 2146, 60, 403, 2156, 58, 401, 2166, 57, 400, 2169, 57, 399,
];
const BAND_X0 = BAND[0] ?? 556;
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
  { src: "/festimages/Pasted 21-10-2026 at 10.19.06.png", alt: "Festival crowd cheering with raised hands" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.14.png", alt: "Dancers in orange costumes on a lit stage" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.23.png", alt: "Crowd dancing under purple stage lights" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.40.png", alt: "Audience in a blue-lit concert hall" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.49.png", alt: "Silhouetted crowd with hands raised before a bright stage" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.59.png", alt: "Stage performers under red and pink lights" },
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
        const [top, bottom] = bandAt(x + COLUMN / 2);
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
        <img className={styles.bg} src="/marqueenew/background.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />

        <div className={styles.corridor}>
          <canvas ref={canvasRef} className={styles.flow} aria-hidden="true" />
        </div>
        <ul className="sr-only">
          {PHOTOS.map((photo) => (
            <li key={photo.src}>{photo.alt}</li>
          ))}
        </ul>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.art} src="/marqueenew/potladies3-wide.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />
      </div>
    </div>
  );
}
