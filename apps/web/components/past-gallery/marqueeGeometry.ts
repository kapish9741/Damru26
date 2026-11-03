/*
 * The ribbon's geometry and the cloth's drawing, shared by the marquee component (main-thread fallback) and the
 * worker that normally draws it off the main thread.
 */
export const DESIGN_W = 2170;
export const DESIGN_H = 725;

/** Photo slot width in design px (matches 3:2 landscape photos, STRIP_H * 1.5 = 510), and the time one full pass takes (seconds). */
export const TILE_W = 510;
export const STRIP_H = 340;
/** How fast the cloth drifts, in design px a second (it used to be one 22-photo lap, 11,220px, in 75 s). */
export const SPEED = 150;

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
export const BAND_X0 = BAND[0] ?? 430;
export const BAND_X1 = BAND[BAND.length - 3] ?? 2150;
/** No extra padding needed — the corridor CSS mask is the hard clip. */
const BAND_PAD = 0;
/** Width of one drawn column, in design px. */
export const COLUMN = 6;
/** Resolution of the prepared photo strip, relative to design px. */
export const STRIP_RES = 1.8;

/** Top and bottom of the ribbon's gap at design x, linearly interpolated between samples. */
export function bandAt(x: number): [number, number] {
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
export function stripAt(x: number): number {
  const p = Math.min(STRIP_AT.length - 1, Math.max(0, x - BAND_X0));
  const i = Math.min(STRIP_AT.length - 2, Math.floor(p));
  const a = STRIP_AT[i] ?? 0;
  const b = STRIP_AT[i + 1] ?? a;
  return a + (b - a) * (p - i);
}

type Source = ImageBitmap | HTMLImageElement;
type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
type AnyCtx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
const natW = (img: Source) => ("naturalWidth" in img ? img.naturalWidth : img.width);
const natH = (img: Source) => ("naturalHeight" in img ? img.naturalHeight : img.height);

/** Lays the photos edge to edge on one strip (one full loop plus one extra slot, so no column ever crosses the end). */
export function buildStrip(images: Source[], makeCanvas: (w: number, h: number) => AnyCanvas): AnyCanvas | null {
  const loop = images.length * TILE_W;
  // (one extra slot is plenty: a column never spans more than STRIP_H / MIN_FLOW_HEIGHT * COLUMN of strip)
  const canvas = makeCanvas(Math.ceil((loop + TILE_W) * STRIP_RES), Math.ceil(STRIP_H * STRIP_RES));
  const ctx = canvas.getContext("2d") as AnyCtx | null;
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
    const scale = Math.max(w / natW(img), STRIP_H / natH(img));
    const dw = natW(img) * scale;
    const dh = natH(img) * scale;
    const dx = x + (w - dw) * 0.5;
    const dy = (STRIP_H - dh) * 0.5;
    ctx.drawImage(img, 0, 0, natW(img), natH(img), dx, dy, dw, dh);
  }
  return canvas;
}

/** One frame of the cloth: every column of the ribbon's gap is cut from the strip at its own spot and bent into the gap. */
export function drawFrame(
  ctx: AnyCtx,
  strip: AnyCanvas,
  canvasW: number,
  canvasH: number,
  k: number,
  t: number,
  loop: number,
  /** The ribbon's alpha mask; when given, the cloth is clipped to it here, so the page need not mask the canvas. */
  mask?: ImageBitmap | null,
) {
  const offset = (t * SPEED) % loop;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvasW, canvasH);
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
    ctx.drawImage(strip as CanvasImageSource, u * STRIP_RES, 0, span * STRIP_RES, STRIP_H * STRIP_RES, x, y0, COLUMN + 0.75, y1 - y0);
  }
  ctx.globalAlpha = 1;
  if (mask) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(mask, 0, 0, canvasW, canvasH);
    ctx.globalCompositeOperation = "source-over";
  }
}
