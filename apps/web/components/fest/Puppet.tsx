"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { shownChecker } from "@/lib/visibility";
import { ambientGate } from "@/lib/ambient";
import { r2 } from "@/lib/r2";

interface PuppetProps {
  id: number;
  src: string;
  smallSrc: string;
  width: number;
  sizes: string;
  alt: string;
  className?: string;
  delay?: number;
  mirrored?: boolean;
}

interface StringConfig {
  topXRatio: number;
  botXRatio: number;
  botYRatio: number;
}

export default function Puppet({
  id,
  src,
  smallSrc,
  width,
  sizes,
  alt,
  className = "",
  delay = 0,
  mirrored = false,
}: PuppetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const puppetRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [useLocalImage, setUseLocalImage] = useState(false);
  const fullUrl = useLocalImage ? src : r2(src);
  const smallUrl = useLocalImage ? smallSrc : r2(smallSrc);
  const hasRemoteImage = fullUrl !== src || smallUrl !== smallSrc;

  useEffect(() => {
    if (!hasRemoteImage) return;
    const image = imageRef.current;
    // The browser can finish a failed request before React attaches the error handler.
    if (image?.complete && image.currentSrc && !image.naturalWidth) {
      const frame = requestAnimationFrame(() => setUseLocalImage(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [hasRemoteImage]);

  // References to the 4 SVG string paths
  const pathRef0 = useRef<SVGPathElement>(null);
  const pathRef1 = useRef<SVGPathElement>(null);
  const pathRef2 = useRef<SVGPathElement>(null);
  const pathRef3 = useRef<SVGPathElement>(null);

  const isFemale = id === 2 || id === 3;

  /*
   * EXACTLY 4 strings per puppet:
   * 1. Left Wrist
   * 2. Left Shoulder
   * 3. Right Shoulder
   * 4. Right Wrist
   *
   * Anatomically mapped to the authentic carved joints of each puppet image:
   * - Puppet 1 (Drummer unmirrored): raised left stick hand, left shoulder, right shoulder, right drum hand
   * - Puppet 2 (Dancer unmirrored): raised left odhni hand, left shoulder, right shoulder, right dance hand
   * - Puppet 3 (Dancer mirrored asset): right dance hand, left shoulder, right shoulder, raised right odhni hand
   * - Puppet 4 (Drummer mirrored): right drum hand, left shoulder, right shoulder, raised right stick hand
   */
  const stringConfigs: StringConfig[] = React.useMemo(() => {
    if (id === 1) {
      return [
        { topXRatio: 0.14, botXRatio: 0.12, botYRatio: 0.29 }, // Left Wrist (beater)
        { topXRatio: 0.37, botXRatio: 0.35, botYRatio: 0.33 }, // Left Shoulder
        { topXRatio: 0.69, botXRatio: 0.72, botYRatio: 0.33 }, // Right Shoulder
        { topXRatio: 0.78, botXRatio: 0.76, botYRatio: 0.51 }, // Right Wrist (drum)
      ];
    } else if (id === 2) {
      return [
        { topXRatio: 0.22, botXRatio: 0.23, botYRatio: 0.19 }, // Left Wrist (veil)
        { topXRatio: 0.38, botXRatio: 0.36, botYRatio: 0.33 }, // Left Shoulder
        { topXRatio: 0.6, botXRatio: 0.62, botYRatio: 0.35 }, // Right Shoulder
        { topXRatio: 0.85, botXRatio: 0.87, botYRatio: 0.42 }, // Right Wrist (extended)
      ];
    } else if (id === 3) {
      return [
        { topXRatio: 0.15, botXRatio: 0.13, botYRatio: 0.42 }, // Left Wrist (extended)
        { topXRatio: 0.4, botXRatio: 0.38, botYRatio: 0.35 }, // Left Shoulder
        { topXRatio: 0.62, botXRatio: 0.64, botYRatio: 0.33 }, // Right Shoulder
        { topXRatio: 0.72, botXRatio: 0.72, botYRatio: 0.12 }, // Right Wrist (veil)
      ];
    } else {
      // id === 4 (Male Drummer mirrored)
      return [
        { topXRatio: 0.22, botXRatio: 0.24, botYRatio: 0.51 }, // Left Wrist (drum)
        { topXRatio: 0.31, botXRatio: 0.28, botYRatio: 0.33 }, // Left Shoulder
        { topXRatio: 0.63, botXRatio: 0.65, botYRatio: 0.33 }, // Right Shoulder
        { topXRatio: 0.88, botXRatio: 0.88, botYRatio: 0.37 }, // Right Wrist (beater)
      ];
    }
  }, [id]);

  useEffect(() => {
    let rafId: number;
    let isRunning = true;

    // Metrics tracking: exact dimensions & distance to top edge of viewport
    let viewportTopOffset = 300;
    let puppetWidth = 240;
    let puppetHeight = 450;

    const pathElements = [pathRef0.current, pathRef1.current, pathRef2.current, pathRef3.current];
    // which strings show at this screen size (two on phones, two others from md up); the hidden ones are not redrawn
    let drawn = pathElements.map(() => true);

    const measureMetrics = () => {
      if (!containerRef.current || !imageRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      viewportTopOffset = Math.max(0, containerRect.top);
      puppetWidth = containerRect.width || 240;
      puppetHeight = imageRef.current.offsetHeight || puppetWidth * (isFemale ? 1.33 : 1.86);

      if (svgRef.current) {
        svgRef.current.style.top = `-${viewportTopOffset}px`;
        svgRef.current.style.height = `${viewportTopOffset + puppetHeight}px`;
      }
      drawn = pathElements.map((p) => !!p && getComputedStyle(p).display !== "none");
    };

    measureMetrics();
    // Resizing the window makes the puppet's wrapper animate to its new size (a 300ms transition), so a reading taken
    // on the resize event itself catches it half way and the strings are then drawn for a size it never ends up at.
    // So it is measured again whenever its size changes, and once more after the transition has finished.
    let settle1 = 0;
    let settle2 = 0;
    const onResize = () => {
      measureMetrics();
      window.clearTimeout(settle1);
      window.clearTimeout(settle2);
      settle1 = window.setTimeout(measureMetrics, 150);
      settle2 = window.setTimeout(measureMetrics, 450);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const sizeWatch = new ResizeObserver(measureMetrics);
    if (containerRef.current) sizeWatch.observe(containerRef.current);
    if (imageRef.current) sizeWatch.observe(imageRef.current);

    // If image loads slightly after mount, recalculate exact height & top offset
    const imgEl = imageRef.current;
    if (imgEl && !imgEl.complete) {
      imgEl.addEventListener("load", measureMetrics);
    }

    // Dynamic spring physics state for each of the 4 marionette strings
    const stringPhysics = stringConfigs.map((cfg) => {
      const initX = cfg.botXRatio * puppetWidth;
      const initY = viewportTopOffset + cfg.botYRatio * puppetHeight;
      return {
        midX: (cfg.topXRatio * puppetWidth + initX) / 2,
        midY: initY * 0.5,
        vx: 0,
        vy: 0,
      };
    });

    // Unique natural frequency & harmonic phase for organic, un-synchronized kathputli sway
    const freq = id === 1 ? 0.82 : id === 2 ? 0.94 : id === 3 ? 0.92 : 0.84;
    const phaseOffset = id === 1 ? 0 : id === 2 ? 1.4 : id === 3 ? 3.5 : 2.7;
    const swayAmp = id === 1 || id === 4 ? 5.2 : 4.4;
    const rotAmp = id === 1 || id === 4 ? 1.25 : 1.1;

    // skip the frame's work while the hero is covered and hidden by a later stacked page
    const isShown = shownChecker(containerRef.current);
    // The animation's own clock: it stops while a finger is scrolling the page (phones; see SmoothScroll) and carries
    // on from where it was, so the puppets do not jump when the scroll ends.
    let clock = 0;
    let lastTime = -1;
    // drawn at 30 fps, on the same frames as the other decorative loops (see lib/ambient)
    const shouldDraw = ambientGate();
    let sinceDraw = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stillOnTouch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const animate = (time: number) => {
      if (!isRunning) return;
      const dt = lastTime < 0 ? 0 : Math.min(100, time - lastTime);
      lastTime = time;
      if (!isShown(time) || document.documentElement.hasAttribute("data-touch-scrolling")) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      clock += dt;
      sinceDraw += dt;
      if (!shouldDraw(time)) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      // the strings' spring steps once per 1/60 s of time passed, so they swing the same at any frame or draw rate
      const springSteps = Math.min(4, Math.max(1, Math.round(sinceDraw / (1000 / 60))));
      sinceDraw = 0;

      const t = clock * 0.001; // seconds

      // Accessibility: respect reduced motion preferences
      const motionMult = reducedMotion.matches ? 0.08 : 1;

      // 1. Organic Kathputli Sway Calculation (Compound pendulum motion)
      // Primary slow sway + subtle secondary harmonic
      const swayX =
        (Math.sin(t * freq + phaseOffset) * swayAmp +
          Math.sin(t * freq * 1.6 + phaseOffset * 0.7) * (swayAmp * 0.28)) *
        motionMult;

      // Bob Y: rises slightly at sway extremes, drops slightly in center (pendulum physics)
      const bobY =
        (Math.cos((t * freq + phaseOffset) * 2) * 2.0 +
          Math.sin(t * freq * 0.8 + phaseOffset) * 1.1) *
        motionMult;

      // Pendulum Tilt (Rotate Z): natural lean corresponding to sway velocity & position
      const rotZ =
        (Math.sin(t * freq + phaseOffset) * rotAmp +
          Math.sin(t * freq * 1.5 + phaseOffset) * (rotAmp * 0.25)) *
        (mirrored ? -1 : 1) *
        motionMult;

      // 3D Depth Twist (Rotate Y): kathputli gently turning in the air
      const rotY =
        Math.sin(t * freq * 0.65 + phaseOffset) * 3.4 * (mirrored ? -1 : 1) * motionMult;

      // Update puppet transform directly via ref (60 FPS, 0 React re-renders)
      if (puppetRef.current) {
        puppetRef.current.style.transform = `translate3d(${swayX.toFixed(2)}px, ${bobY.toFixed(
          2
        )}px, 0) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      // Synchronize 3D stage contact shadow
      if (shadowRef.current) {
        const shadowScale = 1 - bobY / 35;
        const shadowOpacity = 0.45 - bobY / 45;
        shadowRef.current.style.transform = `translate3d(${(swayX * 0.35).toFixed(
          2
        )}px, 0, 0) rotateX(72deg) scale(${shadowScale.toFixed(3)})`;
        shadowRef.current.style.opacity = Math.max(0.2, Math.min(0.6, shadowOpacity)).toFixed(3);
      }

      // 2. String Coordinates and Spring / Damping Physics
      const rad = (rotZ * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      // Pivot is top-center of the puppet: (puppetWidth / 2, 0)
      const pivotX = puppetWidth / 2;
      const pivotY = 0;

      for (let i = 0; i < 4; i++) {
        const cfg = stringConfigs[i];
        const phys = stringPhysics[i];
        const pathEl = pathElements[i];
        if (!pathEl || !cfg || !phys) continue;

        // Static Top Anchor at the very top edge of the viewport (y = 0)
        const topX = cfg.topXRatio * puppetWidth;

        // Bottom Anchor on puppet: local joint point
        const localX = cfg.botXRatio * puppetWidth;
        const localY = cfg.botYRatio * puppetHeight;

        // Rotate anchor around top-center pivot and translate with puppet sway
        const dx = localX - pivotX;
        const dy = localY - pivotY;
        const botActualX = pivotX + swayX + dx * cos - dy * sin;
        const botActualY = viewportTopOffset + bobY + dx * sin + dy * cos;

        // Target midpoint with natural catenary sag (slackening/tautening with motion)
        const targetMidX = (topX + botActualX) / 2;
        const targetMidY = botActualY * 0.5 + 1.8;

        // Lightweight spring-damping physics (from prompt: mid += velocity; velocity += force; velocity *= damping)
        const springK = 0.048;
        const damping = 0.88;

        for (let step = 0; step < springSteps; step++) {
          const forceX = (targetMidX - phys.midX) * springK;
          phys.vx = (phys.vx + forceX) * damping;
          phys.midX += phys.vx;

          const forceY = (targetMidY - phys.midY) * springK;
          phys.vy = (phys.vy + forceY) * damping;
          phys.midY += phys.vy;
        }
        if (!drawn[i]) continue;

        // Curved quadratic Bézier thread extending from top edge of viewport to puppet joint
        const d = `M ${topX.toFixed(1)} 0 Q ${phys.midX.toFixed(1)} ${phys.midY.toFixed(
          1
        )} ${botActualX.toFixed(1)} ${botActualY.toFixed(1)}`;
        pathEl.setAttribute("d", d);
      }

      // Phones: the puppets hang still. They are drawn once (their resting pose, strings included) and the loop ends,
      // so no rAF callback, spring step or style write runs for them while the page is scrolled.
      if (stillOnTouch) return;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      isRunning = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      window.clearTimeout(settle1);
      window.clearTimeout(settle2);
      sizeWatch.disconnect();
      if (imgEl) {
        imgEl.removeEventListener("load", measureMetrics);
      }
    };
  }, [id, isFemale, mirrored, stringConfigs]);

  return (
    <motion.div
      ref={containerRef}
      className={`relative select-none pointer-events-none flex flex-col items-center w-full ${className}`}
      style={{ perspective: "1000px" }}
      initial={{ opacity: 0, y: 35, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.15 + delay * 0.1, ease: "easeOut" }}
    >
      {/* 
        Marionette Strings SVG:
        - Layered visually BEHIND the puppet artwork (-z-10)
        - Extends all the way up to the TOP EDGE of the viewport (top: -viewportTopOffset, y = 0)
        - Extremely thin, subtle, translucent ivory threads
      */}
      <svg
        ref={svgRef}
        className="absolute left-0 w-full pointer-events-none overflow-visible -z-10"
        aria-hidden="true"
      >
        <defs>
          {/* Responsive string styling: refined, delicate strings on desktop and mobile */}
          <style>{`
            .puppet-string-${id} {
              stroke: url(#puppet-thread-mobile-${id});
              stroke-width: 0.24px;
            }
            @media (min-width: 768px) {
              .puppet-string-${id} {
                stroke: url(#puppet-thread-desktop-${id});
                stroke-width: 0.28px;
              }
            }
          `}</style>

          {/* Full Screen Desktop Gradient: Ultra-delicate, subtle ivory theatrical strings */}
          <linearGradient id={`puppet-thread-desktop-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.12" />
            <stop offset="35%" stopColor="#fffaf0" stopOpacity="0.18" />
            <stop offset="70%" stopColor="#fff8e7" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#fffdf8" stopOpacity="0.34" />
          </linearGradient>

          {/* Shorter / Mobile Screens Gradient: Very faint & subtle thread */}
          <linearGradient id={`puppet-thread-mobile-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffdf8" stopOpacity="0.06" />
            <stop offset="35%" stopColor="#fffaf0" stopOpacity="0.08" />
            <stop offset="70%" stopColor="#fff8e7" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#fffdf8" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* 
          Marionette Strings:
          - Mobile (< 768px): 2 clean strings per puppet, lighter subtle opacity.
          - Desktop (>= 768px): Exactly 2 strings per puppet from wrists (pathRef0 & pathRef3). Shoulder strings (pathRef1 & pathRef2) removed.
        */}
        <path
          ref={pathRef0}
          className={`hidden md:inline puppet-string-${id}`}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
        <path
          ref={pathRef1}
          className={`md:hidden puppet-string-${id}`}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
        <path
          ref={pathRef2}
          className={`md:hidden puppet-string-${id}`}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
        <path
          ref={pathRef3}
          className={`hidden md:inline puppet-string-${id}`}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
      </svg>

      {/* 3D Puppet Body - in front of strings (z-10) */}
      <div
        ref={puppetRef}
        className="relative z-10 w-full"
        style={{
          transformOrigin: "top center",
          transformStyle: "preserve-3d",
          willChange: "transform",
          filter:
            "drop-shadow(0 12px 16px rgba(0,0,0,0.28)) drop-shadow(0 3px 6px rgba(0,0,0,0.18))",
        }}
      >
        {/* lazy keeps it out of the head's image preloads (React adds one for every eager <img>), which are kept for the
            hero's backdrop, plate and logo; it is on the first screen, so it still loads as soon as the page is laid out */}
        <img
          ref={imageRef}
          loading="lazy"
          src={fullUrl}
          srcSet={`${smallUrl} 320w, ${fullUrl} ${width}w`}
          sizes={sizes}
          onError={hasRemoteImage ? () => setUseLocalImage(true) : undefined}
          alt={alt}
          width={width}
          height={773}
          className={`w-full h-auto object-contain filter contrast-[1.08] brightness-[1.03] ${mirrored ? "-scale-x-100" : ""
            }`}
          draggable={false}
        />
      </div>

      {/* 3D Ground Contact Shadow on the wooden stage floor */}
      <div
        ref={shadowRef}
        className="h-4 rounded-[100%] pointer-events-none -mt-4 z-0"
        style={{
          width: isFemale ? "85%" : "65%",
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.45) 0%, rgba(20,5,5,0.2) 45%, transparent 75%)",
          filter: "blur(4px)",
          transform: "rotateX(72deg)",
        }}
      />
    </motion.div>
  );
}
