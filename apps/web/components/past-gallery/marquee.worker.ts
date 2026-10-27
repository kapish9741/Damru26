/// <reference lib="webworker" />
/*
 * Draws the marquee's photo cloth on an OffscreenCanvas, so none of the work (about 280 slices a frame) lands on the
 * page's main thread, where it used to compete with scrolling. The page tells it when it is on screen, and its size.
 */
import { DESIGN_H, DESIGN_W, TILE_W, buildStrip, drawFrame } from "./marqueeGeometry";

type In =
  | { type: "init"; canvas: OffscreenCanvas; urls: string[]; maskUrl: string; reduce: boolean }
  | { type: "size"; scale: number; dpr: number }
  | { type: "run"; on: boolean }
  | { type: "warm" };

const ctxScope = self as unknown as DedicatedWorkerGlobalScope;

let canvas: OffscreenCanvas | null = null;
let ctx: OffscreenCanvasRenderingContext2D | null = null;
let strip: OffscreenCanvas | null = null;
let mask: ImageBitmap | null = null;
let urls: string[] = [];
let maskUrl = "";
let loading = false;
let loop = 0;
let k = 0.66;
let reduce = false;
let running = false;
let timer: ReturnType<typeof setTimeout> | null = null;
// the cloth has its own clock, so it carries on from the same spot after a pause
let clock = 0;
let last = 0;

const FRAME_MS = 33; // the cloth drifts slowly (75 s a lap): 30 fps is plenty

function draw() {
  if (!canvas || !ctx || !strip) return;
  drawFrame(ctx, strip, canvas.width, canvas.height, k, reduce ? 0 : clock / 1000, loop, mask);
}

function resize(scale: number, dpr: number) {
  if (!canvas) return;
  k = scale * Math.min(2, dpr);
  const w = Math.round(DESIGN_W * k);
  const h = Math.round(DESIGN_H * k);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  draw();
}

function tick() {
  timer = null;
  if (!running) return;
  const now = performance.now();
  clock += Math.min(100, now - (last || now));
  last = now;
  draw();
  timer = setTimeout(tick, FRAME_MS);
}

function setRunning(on: boolean) {
  if (reduce) on = false;
  running = on;
  if (!on) {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    return;
  }
  // also covers "asked to run before the photos arrived" (slow connections): the loop starts once they are ready
  if (strip && timer === null) {
    last = 0; // no catch-up jump after a pause
    timer = setTimeout(tick, 0);
  }
}

let wantRun = false;
let pendingSize: { scale: number; dpr: number } | null = null;

/** Fetches and prepares the photos. Only done once the marquee is first really in view. */
async function load() {
  if (loading || strip) return;
  loading = true;
  try {
    const [images, corridor] = await Promise.all([
      Promise.all(urls.map(async (u) => createImageBitmap(await (await fetch(u)).blob()))),
      createImageBitmap(await (await fetch(maskUrl)).blob()),
    ]);
    mask = corridor;
    strip = buildStrip(images, (w, h) => new OffscreenCanvas(w, h)) as OffscreenCanvas | null;
    images.forEach((i) => i.close());
    draw();
    if (wantRun) setRunning(true);
  } catch {
    /* a photo failed to load: the ribbon simply shows on its own */
    loading = false;
  }
}

ctxScope.onmessage = (e: MessageEvent<In>) => {
  const m = e.data;
  if (m.type === "init") {
    canvas = m.canvas;
    ctx = canvas.getContext("2d");
    reduce = m.reduce;
    urls = m.urls;
    maskUrl = m.maskUrl;
    loop = urls.length * TILE_W;
    if (pendingSize) resize(pendingSize.scale, pendingSize.dpr);
  } else if (m.type === "size") {
    pendingSize = { scale: m.scale, dpr: m.dpr };
    resize(m.scale, m.dpr);
  } else if (m.type === "warm") {
    void load();
  } else if (m.type === "run") {
    wantRun = m.on;
    if (m.on && !strip) void load();
    setRunning(m.on);
  }
};
