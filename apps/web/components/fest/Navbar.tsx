"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { scrollToTarget } from "@/lib/smooth-scroll";

const LEFT = [
  { label: "Events", href: "#events" },
  { label: "About", href: "#about" },
];
const RIGHT = [
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

/** Start geometry of the big logo, measured from its slot in the hero. */
type Rect = { cx: number; cy: number; w: number; h: number };

const LOGO_RATIO = 4968 / 2701;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
// slow in, slow out: the logo should drift, not snap
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function Star({ className = "" }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`h-2 w-2 shrink-0 select-none text-[#bfa972] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] md:h-2.5 md:w-2.5 ${className}`}
      aria-hidden="true"
    >
      <path d="M12 0C12 7.2 16.8 12 24 12C16.8 12 12 16.8 12 24C12 16.8 7.2 12 0 12C7.2 12 12 7.2 12 0Z" />
    </svg>
  );
}

function NavLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        scrollToTarget(href);
      }}
      className="relative px-1.5 py-1 sm:px-0.5 sm:py-0.5 font-semibold text-[#e8d7a7] transition-colors duration-200 [text-shadow:0_1px_3px_rgba(0,0,0,0.9),0_2px_8px_rgba(0,0,0,0.7)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d7a7]"
    >
      {label}
    </a>
  );
}

/**
 * Site navbar, fixed to the top. At the top of the page the Damru logo is large in the hero and the four links sit
 * together. As you scroll, the links part (two left, two right), opening a gap in the middle while the logo shrinks
 * and glides up into it. Scrolling back reverses everything, so the big logo returns.
 */
export default function Navbar() {
  const [rect, setRect] = useState<Rect | null>(null);
  const [vw, setVw] = useState(1280);
  const rangeRef = useRef(600);

  // Scroll distance over which the transition plays, and the logo's start geometry (from its hero slot).
  useEffect(() => {
    const measure = () => {
      const slot = document.getElementById("hero-logo-slot");
      setVw(document.documentElement.clientWidth);
      rangeRef.current = Math.max(320, window.innerHeight * 0.85);
      if (!slot) return;
      const r = slot.getBoundingClientRect();
      // the hero is pinned at the top, so its slot never moves with scroll
      if (r.width > 0) setRect({ cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height });
    };
    measure();
    // re-measure after the hero's entrance animation has settled (it starts slightly offset and scaled)
    const late = [1300, 2600].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    return () => {
      late.forEach(window.clearTimeout);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const compact = vw < 768;
  const navH = compact ? 54 : 68; // bar height; sleek, balanced height
  const endW = compact ? 48 : 84;
  const slotW = compact ? 68 : 120; // width of the gap the links open for the logo

  // Publish the bar height so stacked pages can stop at its bottom edge (see StackedSection).
  useEffect(() => {
    document.documentElement.style.setProperty("--nav-h", `${navH}px`);
    return () => {
      document.documentElement.style.removeProperty("--nav-h");
    };
  }, [navH]);

  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  useMotionValueEvent(scrollY, "change", (v) => progress.set(ease(clamp01(v / rangeRef.current))));
  useEffect(() => {
    progress.set(ease(clamp01(window.scrollY / rangeRef.current)));
  }, [progress, rect]);

  const gapWidth = useTransform(progress, (e) => lerp(compact ? 8 : 12, slotW, e));
  const gapStar = useTransform(progress, [0, 0.35], [1, 0]);
  const barOpacity = useTransform(progress, [0, 0.6], [0, 1]);

  const startW = rect?.w ?? 300;
  const endScale = endW / startW;
  const logoX = useTransform(progress, (e) =>
    rect ? lerp(rect.cx - rect.w / 2, vw / 2 - rect.w / 2, e) : 0,
  );
  const logoY = useTransform(progress, (e) =>
    rect ? lerp(rect.cy - rect.h / 2, navH / 2 - rect.h / 2, e) : 0,
  );
  const logoScale = useTransform(progress, (e) => lerp(1, endScale, e));
  // the soft glow around the big logo eases off as it becomes part of the bar
  const logoShadow = useTransform(progress, (e) =>
    `drop-shadow(0 4px ${lerp(24, 6, e).toFixed(1)}px rgba(0,0,0,0.65)) drop-shadow(0 1px 8px rgba(254,230,182,${lerp(0.35, 0.15, e).toFixed(2)}))`,
  );

  return (
    <>
      {/* the bar: clear over the hero, then frosted glass. Pages stop below it, so only the hero's sky sits behind. */}
      <motion.div
        style={{
          opacity: barOpacity,
          height: navH,
          background:
            "linear-gradient(to bottom, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.08) 100%), rgba(32,10,34,0.30)",
          backdropFilter: "blur(22px) saturate(1.8)",
          WebkitBackdropFilter: "blur(22px) saturate(1.8)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(255,255,255,0.08), 0 12px 32px -12px rgba(20,4,24,0.5)",
        }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[90]"
        aria-hidden="true"
      />

      <nav
        className="navbar pointer-events-none fixed inset-x-0 top-0 z-[95] select-none"
        style={{ height: navH }}
        aria-label="Festival Navigation"
      >
        {/* three columns: the middle one (the logo's gap) is always exactly centred, however long the words are */}
        <div className="pointer-events-none grid h-full w-full grid-cols-[1fr_auto_1fr] items-center gap-x-1.5 px-2.5 sm:gap-x-3.5 md:gap-x-4 text-[12px] tracking-[0.025em] sm:px-6 sm:text-[15px] sm:tracking-[0.04em] md:text-[16.5px]">
          <div className="pointer-events-auto flex items-center justify-end gap-1.5 sm:gap-3.5 md:gap-4">
            <NavLink {...LEFT[0]!} />
            <Star className="opacity-75 scale-75 sm:scale-100 sm:opacity-100" />
            <NavLink {...LEFT[1]!} />
          </div>

          {/* the gap that opens for the logo; the middle star fades out as it widens */}
          <motion.div style={{ width: gapWidth }} className="flex h-6 items-center justify-center">
            <motion.span style={{ opacity: gapStar }} className="flex">
              <Star />
            </motion.span>
          </motion.div>

          <div className="pointer-events-auto flex items-center justify-start gap-1.5 sm:gap-3.5 md:gap-4">
            <NavLink {...RIGHT[0]!} />
            <Star className="opacity-75 scale-75 sm:scale-100 sm:opacity-100" />
            <NavLink {...RIGHT[1]!} />
          </div>
        </div>
      </nav>

      {/* The one Damru logo: large in the hero, small in the middle of the bar. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: rect ? 1 : 0 }}
        transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
        className="pointer-events-none fixed left-0 top-0 z-[96]"
      >
        <motion.button
          type="button"
          onClick={() => scrollToTarget(0, { duration: 1.6 })}
          aria-label="Damru '26, back to top"
          style={{
            x: logoX,
            y: logoY,
            scale: logoScale,
            width: startW,
            height: rect?.h ?? startW / LOGO_RATIO,
            filter: logoShadow,
            transformOrigin: "50% 50%",
          }}
          className="pointer-events-auto block cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d7a7]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/Group 1.svg"
            alt="Damru '26"
            draggable={false}
            className="h-full w-full object-contain"
          />
        </motion.button>
      </motion.div>
    </>
  );
}
