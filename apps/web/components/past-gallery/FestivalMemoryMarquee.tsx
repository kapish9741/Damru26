"use client";

import { r2 } from "@/lib/r2";
import { useEffect, useRef } from "react";
import { useAfterFirstScreen } from "@/lib/use-after-first-screen";
import AvifImage from "@/components/ui/AvifImage";
import styles from "./FestivalMemoryMarquee.module.css";
import type { CSSVars } from "./cssVars";
import { shownChecker } from "@/lib/visibility";
import {
  DESIGN_H,
  DESIGN_W,
  TILE_W,
  buildStrip,
  drawFrame,
} from "./marqueeGeometry";

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;

/**
 * Stage size = the supplied artwork (marqueefinal/potlady.webp, 2164 x 727). Everything is placed on this grid and the
 * whole stage is scaled to the section width, so the woman, the pot, and the two ribbon lines stay registered at every size.
 */
/**
 * Responsive sizing: from NARROW_BELOW px wide upward the whole 2170-wide artwork is shown. Below that, the width of
 * artwork shown shrinks (never under MIN_SPAN) so the lady stays big enough to read, and what no longer fits is cut
 * off on the right, where the ribbon runs on. SPAN_PER_PX is how fast it shrinks as the screen narrows.
 */
const NARROW_BELOW = 900;
const MIN_SPAN = 1100;
const SPAN_PER_PX = 2.2;
const TRIM_TOP = 70; // design rows cut from the top on narrow screens (was 95, which cut the top of the lady's head: it starts at row ~85)
const TRIM_BOTTOM = 0; // and from the bottom: none. The lady's skirt runs to the artwork's last row, so any trim here cuts it straight across (it was 125)

/** Photographs from past Damru editions curated with high-energy fest and dance highlights. */
const PHOTOS = [
  { src: r2("/pastglory/pastgalleryimages/Damru Day 2 Nov 30 2025 (2).webp"), alt: "Damru festival stage dance troupe in black" },
  { src: r2("/pastglory/pastgalleryimages/Damru Day 2 Nov 30 2025 (15).webp"), alt: "Concert performer with purple confetti blast" },
  { src: r2("/pastglory/pastgalleryimages/Damru Fest 2.0 Nov 29 2025 (17).webp"), alt: "Traditional Rajasthani Nagada drum and flute artists" },
  { src: r2("/pastglory/pastgalleryimages/Damru Day 2 Nov 30 2025 (4).webp"), alt: "Synchronized white costume dance troupe" },
  { src: r2("/pastglory/pastgalleryimages/Damru Fest 2.0 Nov 29 2025 (12).webp"), alt: "IKTARA live concert vocalist on stage" },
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
  const artLate = useAfterFirstScreen(); // the pot-lady art waits for the first screen on a phone
  const wrapRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    const host = hostRef.current;
    if (!el || !host) return;
    // a canvas whose control has moved to a worker cannot be handed over twice, so each run makes its own
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scale = 0.66;
    let alive = true;

    // The cloth is drawn in a worker, on an OffscreenCanvas, so it never competes with scrolling for the main thread.
    // (Without OffscreenCanvas support it is drawn on the main thread below.)
    let worker: Worker | null = null;
    let mainDraw: ((on: boolean) => void) | null = null;
    let mainResize: (() => void) | null = null;
    let loadMain: (() => void) | null = null;
    let cleanupMain: (() => void) | null = null;

    if (typeof Worker !== "undefined" && "transferControlToOffscreen" in canvas) {
      try {
        el.dataset.premasked = "1"; // the worker clips the cloth itself, so the page's CSS mask is switched off
        worker = new Worker(new URL("./marquee.worker.ts", import.meta.url), { type: "module" });
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage(
          { type: "init", canvas: offscreen, urls: PHOTOS.map((p) => p.src), maskUrl: r2("/marqueefinal/corridor.webp"), reduce: reduceMotion },
          [offscreen],
        );
      } catch {
        worker = null;
        delete el.dataset.premasked;
      }
    }

    if (!worker) {
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        canvas.remove();
        return;
      }
      let strip: AnyCanvas | null = null;
      let frame = 0;
      let on = false;
      const loop = PHOTOS.length * TILE_W;
      let clock = 0;
      let lastNow = 0;
      let lastDraw = -Infinity;
      let lastScroll = -Infinity;
      const onScroll = () => {
        lastScroll = performance.now();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      const draw = () => {
        if (!strip) return;
        const k = scale * Math.min(2, window.devicePixelRatio || 1);
        const w = Math.round(DESIGN_W * k);
        const h = Math.round(DESIGN_H * k);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        drawFrame(ctx, strip, w, h, k, reduceMotion ? 0 : clock / 1000, loop);
      };
      const tick = (now: number) => {
        const dt = Math.min(100, now - (lastNow || now));
        lastNow = now;
        // no worker: stay out of the way of scrolling, and resume from the same spot
        if (now - lastScroll >= 160) {
          clock += dt;
          if (now - lastDraw >= 33) {
            lastDraw = now;
            draw();
          }
        }
        frame = on && !reduceMotion ? requestAnimationFrame(tick) : 0;
      };
      mainDraw = (next) => {
        on = next;
        if (on) load(); // the photos are only fetched once the marquee is first in view
        if (on && !frame && strip && !reduceMotion) {
          lastNow = 0;
          frame = requestAnimationFrame(tick);
        }
      };
      mainResize = draw;
      let loading = false;
      const load = () => {
        if (loading || strip) return;
        loading = true;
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
            strip = buildStrip(images, (w, h) => {
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              return c;
            });
            draw();
            mainDraw?.(on);
          })
          .catch(() => {
            loading = false;
          });
      };
      loadMain = load;
      cleanupMain = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScroll);
      };
    }

    const sendSize = () => {
      worker?.postMessage({ type: "size", scale, dpr: window.devicePixelRatio || 1 });
      mainResize?.();
    };

    // a pinned gallery stays "on screen" for the IntersectionObserver while hidden under the next page: check that too
    const isShown = shownChecker(el);
    let running = false;
    // "in the window" means at least a third of the marquee's height is inside the viewport. The IntersectionObserver
    // below works that out as part of the browser's own frame, so nothing here has to measure the page while scrolling
    let inWindow = false;
    const sync = () => {
      const on = inWindow && !document.hidden && isShown(performance.now());
      if (on === running) return;
      running = on;
      worker?.postMessage({ type: "run", on });
      mainDraw?.(on);
    };
    // the cloth runs only while the gallery is really on screen, and stands still the moment it is not
    const poll = window.setInterval(sync, 250);
    document.addEventListener("visibilitychange", sync);

    const applySize = (w: number) => {
      const span = w >= NARROW_BELOW ? DESIGN_W : Math.max(MIN_SPAN, DESIGN_W - (NARROW_BELOW - w) * SPAN_PER_PX);
      scale = w / span;
      el.style.setProperty("--s", String(scale));
      el.style.setProperty("--ox", "0px"); // always from the left edge, so the lady is never cropped
      // narrow screens also lose the artwork's empty bands above and below, which would show as big gaps between sections
      const narrow = w < NARROW_BELOW;
      el.style.setProperty("--trim-top", narrow ? String(TRIM_TOP) : "0");
      el.style.setProperty("--trim-bottom", narrow ? String(TRIM_BOTTOM) : "0");
      sendSize();
    };
    applySize(el.clientWidth || window.innerWidth); // sized before the first paint, so there is no flash at the wrong scale
    const ro = new ResizeObserver(([entry]) => {
      if (entry) applySize(entry.contentRect.width);
    });
    ro.observe(el);

    // wake the check as soon as the marquee gets near the window, rather than waiting for the next poll
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry) inWindow = entry.isIntersecting && entry.intersectionRect.height >= entry.boundingClientRect.height / 3;
        sync();
      },
      { threshold: [0, 0.2, 0.3, 0.32, 0.34, 0.36, 0.4, 0.5] },
    );
    io.observe(el);
    // the photos are fetched once the marquee is within a screen of the window, and not before
    const warm = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        worker?.postMessage({ type: "warm" });
        loadMain?.();
        warm.disconnect();
      },
      { rootMargin: "250% 0px" }, // about 2.5 screens ahead (was 1), so the photos are decoded before a fast scroll arrives
    );
    warm.observe(el);

    return () => {
      alive = false;
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", sync);
      ro.disconnect();
      io.disconnect();
      warm.disconnect();
      worker?.terminate();
      delete el.dataset.premasked;
      cleanupMain?.();
      canvas.remove();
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
        <div className={styles.corridor} style={{ "--corridor-mask": `url("${r2("/marqueefinal/corridor.webp")}")` } as CSSVars}>
          <div ref={hostRef} className={styles.flow} />
        </div>
        <ul className="sr-only">
          {PHOTOS.map((photo) => (
            <li key={photo.src}>{photo.alt}</li>
          ))}
        </ul>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <AvifImage loading={artLate ? "eager" : "lazy"} fetchPriority="low" className={styles.art} src={artLate ? "/marqueefinal/potladyfinal2-web.webp" : undefined} alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />
      </div>
    </div>
  );
}
