"use client";

import { r2 } from "@/lib/r2";
import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { shownChecker } from "@/lib/visibility";
import { ambientGate } from "@/lib/ambient";

// Vertical fades that hand the artwork over between the stationary base and the two animated flame layers.
// Base keeps the rocks, logs and embers fixed; the flame layers own everything above them.
const BASE_MASK =
  "linear-gradient(to bottom, transparent 0%, transparent 42%, #000 62%)";
const FLAME_LOW_MASK =
  "linear-gradient(to bottom, transparent 0%, #000 10%, #000 50%, transparent 68%)";
const FLAME_HIGH_MASK =
  "linear-gradient(to bottom, #000 0%, #000 22%, transparent 55%)";

// Layered sines with unrelated periods: smooth, never visibly looping, range roughly -1..1.
const wave = (t: number, p: number) =>
  (Math.sin(t + p) + 0.6 * Math.sin(t * 2.3 + p * 1.7 + 1) + 0.4 * Math.sin(t * 3.7 + p * 0.6 + 2)) / 2;

// Two independent noise fields (A and B). B is cross-faded over A so the flame tongues genuinely re-form
// instead of just sliding around. "low" layers shimmer the body, "high" layers whip the tips.
const FIELD_A = { seed: 7, freq: 1, phase: 0 };
const FIELD_B = { seed: 23, freq: 1.3, phase: 2.1 };
const LAYERS = [
  { id: "campfire-flame-low-a", field: FIELD_A, strength: 0.06, mask: FLAME_LOW_MASK },
  { id: "campfire-flame-low-b", field: FIELD_B, strength: 0.06, mask: FLAME_LOW_MASK },
  { id: "campfire-flame-high-a", field: FIELD_A, strength: 0.14, mask: FLAME_HIGH_MASK },
  { id: "campfire-flame-high-b", field: FIELD_B, strength: 0.14, mask: FLAME_HIGH_MASK },
];

// the campfire is at most 130px wide on phones and 230px from md up (its wrapper below), far under the 1536px artwork
const CAMPFIRE_SIZES = "(min-width: 768px) 230px, 130px";

export default function Campfire() {
  const rootRef = useRef<HTMLDivElement>(null);
  const swayRef = useRef<HTMLDivElement>(null);
  const noiseRefs = useRef<(SVGFETurbulenceElement | null)[]>([]);
  const driftRefs = useRef<(SVGFEOffsetElement | null)[]>([]);
  const mapRefs = useRef<(SVGFEDisplacementMapElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const sway = swayRef.current;
    if (!root || !sway) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      mapRefs.current.forEach((el) => el?.setAttribute("scale", "0"));
      layerRefs.current.forEach((el, i) => {
        if (el && LAYERS[i]?.field === FIELD_B) el.style.opacity = "0";
      });
      return;
    }

    let width = root.offsetWidth || 230;
    let height = root.offsetHeight || 153;
    const observer = new ResizeObserver(() => {
      width = root.offsetWidth || width;
      height = root.offsetHeight || height;
    });
    observer.observe(root);

    let frame = 0;

    // skip the frame's work while the hero is covered and hidden by a later stacked page
    const isShown = shownChecker(root);
    // The fire's own clock: it holds still while a finger is scrolling the page (phones; see SmoothScroll), because
    // its SVG distortion filters are re-drawn on the CPU every frame, and carries on from where it was afterwards.
    let clock = 0;
    let lastNow = -1;
    // drawn at 30 fps, on the same frames as the other decorative loops (see lib/ambient): each draw re-renders the
    // four noise filters on the CPU
    const shouldDraw = ambientGate();
    // Phones keep the fire's sway and its two shapes cross-fading (cheap: a transform and an opacity), but not the
    // noise filters' motion or the brightness flicker: those re-rasterise the whole fire on the CPU on every draw, the
    // largest share of a phone's work while the page sits on the hero (the puppets hang still on phones for the same
    // reason).
    const lite = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const tick = (now: number) => {
      const dt = lastNow < 0 ? 0 : Math.min(100, now - lastNow);
      lastNow = now;
      // (the cheap attribute check first: the visibility check makes the browser bring styles up to date, which in the
      // middle of a scroll forced a full restyle and dropped frames)
      if (document.documentElement.hasAttribute("data-touch-scrolling") || !isShown(now)) {
        frame = requestAnimationFrame(tick);
        return;
      }
      clock += dt;
      if (!shouldDraw(now)) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const t = clock / 1000;
      const k = 230 / width;

      if (!lite) LAYERS.forEach((layer, i) => {
        const field = layer.field;
        const ph = field.phase;

        // Tall, narrow tongues whose width and height keep changing, drifting upward like rising heat
        const fx = (0.032 + 0.008 * wave(t * 0.9, 0.3 + ph)) * field.freq * k;
        const fy = (0.014 + 0.005 * wave(t * 0.8, 1.9 + ph)) * k;
        const dx = 0.1 * width * wave(t * 1.3, 4.2 + ph);
        const dy = -0.12 * height * (0.55 + 0.45 * wave(t * 1.7, 2.6 + ph));

        noiseRefs.current[i]?.setAttribute("baseFrequency", `${fx.toFixed(5)} ${fy.toFixed(5)}`);
        driftRefs.current[i]?.setAttribute("dx", dx.toFixed(2));
        driftRefs.current[i]?.setAttribute("dy", dy.toFixed(2));
        mapRefs.current[i]?.setAttribute(
          "scale",
          (width * layer.strength * (1 + 0.3 * wave(t * 1.5, 0.7 + ph))).toFixed(2),
        );
      });

      // Field B fades in and out over the always-opaque field A, morphing the flame shape
      const morph = Math.min(1, Math.max(0, 0.5 + 0.7 * wave(t * 0.85, 1.4))).toFixed(3);
      layerRefs.current.forEach((el, i) => {
        if (el && LAYERS[i]?.field === FIELD_B) el.style.opacity = morph;
      });

      // Whole-flame body language: lean, rise and fall, and uneven light flicker
      const lean = 2 * wave(t * 1.3, 5.5);
      const rise = 1 + 0.03 * wave(t * 2.1, 2.2);
      const glow = 1.03 + 0.07 * wave(t * 3.4, 0.9);
      sway.style.transform = `skewX(${lean.toFixed(3)}deg) scaleY(${rise.toFixed(4)})`;
      if (!lite) sway.style.filter = `brightness(${glow.toFixed(3)})`;

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="absolute bottom-[1.8%] min-[400px]:bottom-[2.2%] md:bottom-[1.2%] left-1/2 -translate-x-1/2 z-25 pointer-events-none select-none flex flex-col items-center">
      {/* Soft Ambient Ground Warm Glow */}
      <div className="absolute -bottom-1 w-[140%] h-8 bg-radial from-[#ff7a00]/35 via-[#d45000]/15 to-transparent blur-md rounded-full pointer-events-none animate-ember-pulse" />

      {/* Campfire Container */}
      <motion.div
        ref={rootRef}
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
        className="relative w-[clamp(90px,23vw,130px)] md:w-[clamp(150px,14.5vw,230px)]"
      >
        {/* Turbulence-driven flame distortion filters, one per animated layer */}
        <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
          <defs>
            {LAYERS.map((layer, i) => (
              <filter
                key={layer.id}
                id={layer.id}
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence
                  ref={(el) => {
                    noiseRefs.current[i] = el;
                  }}
                  type="fractalNoise"
                  baseFrequency="0.03 0.014"
                  numOctaves={3}
                  seed={layer.field.seed}
                  result="noise"
                />
                <feOffset
                  ref={(el) => {
                    driftRefs.current[i] = el;
                  }}
                  in="noise"
                  dx="0"
                  dy="0"
                  result="drift"
                />
                <feDisplacementMap
                  ref={(el) => {
                    mapRefs.current[i] = el;
                  }}
                  in="SourceGraphic"
                  in2="drift"
                  scale={0}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              </filter>
            ))}
          </defs>
        </svg>

        {/* Solid Rocks, Embers, and Logs on the land (stationary; flames above are handed to the animated layers) */}
        {/* lazy keeps the fire out of the head's image preloads (React adds one for every eager <img>), which are kept
            for the hero's backdrop, plate and logo; it is on the first screen, so it still loads once laid out */}
        <img
          loading="lazy"
          src={r2("/assets/campfire_base.webp")}
          srcSet={`${r2("/assets/campfire_base-512.webp")} 512w, ${r2("/assets/campfire_base-768.webp")} 768w, ${r2("/assets/campfire_base.webp")} 1536w`}
          sizes={CAMPFIRE_SIZES}
          alt="Royal Festive Campfire"
          className="w-full h-auto object-contain filter drop-shadow-[0_0_18px_rgba(255,120,20,0.4)] drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]"
          style={{ maskImage: BASE_MASK, WebkitMaskImage: BASE_MASK }}
          draggable={false}
        />

        {/* Living flames: lean + breathing, anchored at the logs */}
        <div
          ref={swayRef}
          className="absolute inset-0 w-full h-full origin-[50%_72%] pointer-events-none will-change-transform"
        >
          {LAYERS.map((layer, i) => (
            <div
              key={layer.id}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className="absolute inset-0 w-full h-full"
              style={{
                filter: `url(#${layer.id})`,
                maskImage: layer.mask,
                WebkitMaskImage: layer.mask,
              }}
            >
              <img
                loading="lazy"
                src={r2("/assets/campfire_flames.webp")}
                srcSet={`${r2("/assets/campfire_flames-512.webp")} 512w, ${r2("/assets/campfire_flames-768.webp")} 768w, ${r2("/assets/campfire_flames.webp")} 1536w`}
                sizes={CAMPFIRE_SIZES}
                alt=""
                className="w-full h-auto object-contain"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
