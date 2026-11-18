"use client";

import { r2 } from "@/lib/r2";
import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import Link from "next/link";
import { Ticket } from "lucide-react";
import { scrollToTarget } from "@/lib/smooth-scroll";

const LEFT = [
  { label: "Events", href: "/events", mobileHide: false },
  { label: "Sponsors", href: "#sponsors", mobileHide: true },
  { label: "Gallery", href: "#gallery", mobileHide: false },
];
const RIGHT = [
  { label: "Contact", href: "/contact", mobileHide: true },
  { label: "About", href: "/about", mobileHide: false },
  { label: "General Pass", href: "/general-pass", mobileHide: false, ticket: true },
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
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`h-2.5 w-2.5 shrink-0 select-none text-[#e8d7a7] drop-shadow-[0_0_6px_rgba(245,215,127,0.55)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] md:h-3 md:w-3 ${className}`}
      aria-hidden="true"
    >
      <path d="M12 0C12 7.2 16.8 12 24 12C16.8 12 12 16.8 12 24C12 16.8 7.2 12 0 12C7.2 12 12 7.2 12 0Z" />
    </svg>
  );
}

/** Gold ticket stub notches: a round bite out of each end (a mask, so the ticket's own background shows the shape). */
const TICKET_MASK =
  "radial-gradient(circle 5px at 0 50%, transparent 97%, #000) left / 51% 100% no-repeat, radial-gradient(circle 5px at 100% 50%, transparent 97%, #000) right / 51% 100% no-repeat";

/** The General Pass link, drawn as a small gold ticket: notched ends, a perforation, and a ticket icon on its stub. */
function TicketLink({ label, shortLabel, href }: { label: string; shortLabel: string; href: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="group relative flex min-h-[26px] items-center whitespace-nowrap rounded-[4px] bg-gradient-to-b from-[#f7d27a] to-[#e2ad45] font-bold text-[#4a1424] shadow-[0_2px_8px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:-translate-y-px hover:-rotate-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d7a7] sm:min-h-[32px]"
      style={{ mask: TICKET_MASK, WebkitMask: TICKET_MASK }}
    >
      <span className="flex items-center self-stretch border-r border-dashed border-[#4a1424]/45 pl-1.5 pr-1 sm:pl-3 sm:pr-2" aria-hidden="true">
        <Ticket className="h-3 w-3 sm:h-4 sm:w-4" strokeWidth={2.2} />
      </span>
      {/* phones: the bar has room for one short word here (the logo sits right beside it) */}
      <span className="pl-1 pr-2 sm:pl-2 sm:pr-3.5">
        <span className="sm:hidden">{shortLabel}</span>
        <span className="hidden sm:inline">{label}</span>
      </span>
    </Link>
  );
}

function NavLink({ label, href, mobileHide = false, ticket = false }: { label: string; href: string; mobileHide?: boolean; ticket?: boolean }) {
  if (ticket) return <TicketLink label={label} shortLabel="Pass" href={href} />;
  const className =
    `group relative min-h-[36px] sm:min-h-0 flex items-center px-1.5 py-1 sm:px-3 sm:py-1 rounded-full font-semibold whitespace-nowrap text-[#e8d7a7] transition-all duration-200 [text-shadow:0_1px_3px_rgba(0,0,0,0.9),0_2px_8px_rgba(0,0,0,0.7)] hover:text-[#fff5db] hover:bg-white/[0.07] hover:shadow-[inset_0_1px_0_rgba(245,215,127,0.3),0_0_12px_rgba(212,175,55,0.22)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d7a7]` +
    (mobileHide ? " hidden sm:flex" : "");
  // next.js route — client-side navigation
  if (href.startsWith("/") && !href.endsWith(".html")) {
    return (
      <Link href={href} className={className}>
        <span className="relative z-10">{label}</span>
      </Link>
    );
  }
  // Explore RU (/map/index.html) — reopen GameIntro's game loader on plain click; other static files fall through normally
  if (href === "/map/index.html") {
    return (
      <a
        href={href}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (window.__damruGame === "off") return;
          e.preventDefault();
          window.dispatchEvent(new Event("damru:open-game"));
        }}
        className={className}
      >
        <span className="relative z-10">{label}</span>
      </a>
    );
  }
  // static file — full page load; hash links — smooth scroll
  if (href.startsWith("/")) {
    return (
      <a href={href} className={className}>
        <span className="relative z-10">{label}</span>
      </a>
    );
  }
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        scrollToTarget(href);
      }}
      className={className}
    >
      <span className="relative z-10">{label}</span>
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
  const [range, setRange] = useState(600);
  // Phones scroll on the browser's own thread, so a logo moved by JavaScript from scroll events trails the page by a
  // frame or more (it jittered all the way from the landing page to the events). Where the browser can tie an
  // animation to the scroll itself, phones get the very same move as a scroll-driven CSS animation instead.
  const [scrollDriven, setScrollDriven] = useState(false);
  // Phones: the links do not part as you scroll (see gapWidth); they sit at their final spacing from the start
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    setTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
    setScrollDriven(
      window.matchMedia("(hover: none) and (pointer: coarse)").matches &&
        typeof CSS !== "undefined" &&
        CSS.supports("animation-timeline", "scroll()") &&
        CSS.supports("animation-range", "0px 100px") &&
        CSS.supports("animation-timing-function", "linear(0, 1)"),
    );
  }, []);

  // Scroll distance over which the transition plays, and the logo's start geometry (from its hero slot).
  useEffect(() => {
    const measure = () => {
      const slot = document.getElementById("hero-logo-slot");
      setVw(document.documentElement.clientWidth);
      rangeRef.current = Math.max(320, window.innerHeight * 0.85);
      setRange(rangeRef.current);
      if (!slot) return;
      const r = slot.getBoundingClientRect();
      // the hero is pinned at the top, so its slot never moves with scroll
      if (r.width > 0) setRect({ cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height });
    };
    measure();
    // re-measure after the hero's entrance animation has settled (it starts slightly offset and scaled)
    const late = [1300, 2600].map((ms) => window.setTimeout(measure, ms));
    // Phones: the address bar sliding away (or back) as you scroll changes only the viewport's height, and re-measuring
    // then rewrote the logo's path in the middle of its glide, so it jumped. On touch devices only a change of width
    // (turning the phone) re-measures.
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    let lastW = window.innerWidth;
    const onResize = () => {
      if (touch && window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      measure();
    };
    window.addEventListener("resize", onResize);
    return () => {
      late.forEach(window.clearTimeout);
      window.removeEventListener("resize", onResize);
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
  useMotionValueEvent(scrollY, "change", (v) => {
    // the scroll-driven CSS animation moves the logo by itself, and on phones nothing else reads this progress
    if (scrollDriven) return;
    progress.set(ease(clamp01(v / rangeRef.current)));
  });
  useEffect(() => {
    progress.set(ease(clamp01(window.scrollY / rangeRef.current)));
  }, [progress, rect]);

  const shouldReduceMotion = useReducedMotion();

  // The bar's own fade (computers): tied to the scroll itself, over the logo's glide (the same range the phones use, see
  // navFadeCss), instead of a timer that starts when the page passes a threshold. So the bar and the logo move as one,
  // in both directions, there is no point where it switches, and nothing is re-rendered while it fades. It is complete
  // the moment the logo has docked, and gone again when the logo is back in the hero.
  const barFade = useTransform(scrollY, (v) => ease(clamp01((v / rangeRef.current - 0.1) / 0.9)));
  const barY = useTransform(barFade, (e) => (shouldReduceMotion ? 0 : (e - 1) * 20));
  const barVisibility = useTransform(barFade, (e) => (e > 0.001 ? "visible" : "hidden"));
  // loaded (or refreshed) already scrolled down: the bar is there from the first frame
  useEffect(() => {
    scrollY.set(window.scrollY);
  }, [scrollY]);

  const barVariants: Variants = {
    hidden: {
      y: shouldReduceMotion ? 0 : -20,
      opacity: 0,
      transition: {
        duration: shouldReduceMotion ? 0.15 : 0.35,
        ease: [0.4, 0, 0.2, 1],
      },
      transitionEnd: {
        visibility: "hidden",
      },
    },
    visible: {
      y: 0,
      opacity: 1,
      visibility: "visible",
      transition: {
        duration: shouldReduceMotion ? 0.15 : 0.45,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  // Phones: the gap is already as wide as it will get. Opening it was a JavaScript write of `width` (a layout change) and
  // of the star's opacity on every scroll frame, running behind the browser's own scrolling, which showed as jitter all
  // the way from the landing page to the Events page. The bar is still hidden while the first scroll starts and fades in
  // with the links in place; the logo's glide into the gap is untouched.
  const gapWidth = useTransform(progress, (e) => (touch ? slotW : lerp(compact ? 8 : 12, slotW, e)));
  const gapStar = useTransform(progress, (e) => (touch ? 0 : lerp(1, 0, clamp01(e / 0.35))));

  const startW = rect?.w ?? 300;
  const endScale = endW / startW;
  const logoX = useTransform(progress, (e) =>
    rect ? lerp(rect.cx - rect.w / 2, vw / 2 - rect.w / 2, e) : 0,
  );
  const logoY = useTransform(progress, (e) =>
    rect ? lerp(rect.cy - rect.h / 2, navH / 2 - rect.h / 2, e) : 0,
  );
  const logoScale = useTransform(progress, (e) => lerp(1, endScale, e));
  // the same start, end and smoothstep easing as above, as keyframes on the page's scroll (phones, see scrollDriven)
  const dockCss =
    scrollDriven && rect
      ? `@keyframes damru-logo-dock{from{transform:translate(${(rect.cx - rect.w / 2).toFixed(2)}px,${(rect.cy - rect.h / 2).toFixed(2)}px) scale(1)}to{transform:translate(${(vw / 2 - rect.w / 2).toFixed(2)}px,${(navH / 2 - rect.h / 2).toFixed(2)}px) scale(${endScale.toFixed(5)})}}` +
        `.damru-logo-dock{animation:damru-logo-dock 1ms both;animation-timing-function:linear(0,0.028 10%,0.104 20%,0.216 30%,0.352 40%,0.5 50%,0.648 60%,0.784 70%,0.896 80%,0.972 90%,1);animation-timeline:scroll(root block);animation-range:0px ${range.toFixed(1)}px}`
      : null;
  // switches the hidden-until-scrolled state on (globals.css) only while the fade animation below is really in place
  useEffect(() => {
    if (!scrollDriven) return;
    const root = document.documentElement;
    root.setAttribute("data-nav-fade", "");
    return () => root.removeAttribute("data-nav-fade");
  }, [scrollDriven]);

  // Phones, same scroll-driven path: there is no navbar at the top of the page. The bar fades in from a tenth of the logo's
  // glide and the links from 40% of it, both on the page's scroll with the logo's own range, so the bar is complete the
  // moment the logo has docked. Opacity and visibility only (compositor, no JavaScript); the hidden starting state is in
  // globals.css so nothing shows before this runs. Reduced motion: no fade, the bar simply appears at the end of the range.
  const navFadeCss = scrollDriven
    ? `@keyframes nav-phone-in{from{opacity:0;visibility:hidden}to{opacity:1;visibility:visible}}` +
      `.nav-phone-bar,.nav-phone-links{animation:nav-phone-in 1ms linear both;animation-timeline:scroll(root block)}` +
      `.nav-phone-bar{animation-range:${(range * 0.1).toFixed(1)}px ${range.toFixed(1)}px}` +
      `.nav-phone-links{animation-range:${(range * 0.4).toFixed(1)}px ${range.toFixed(1)}px}` +
      `@media (prefers-reduced-motion:reduce){.nav-phone-bar,.nav-phone-links{animation-timing-function:steps(1,jump-end);animation-range:0px ${range.toFixed(1)}px}}`
    : null;
  // the soft glow around the logo is fixed and shrinks with it (a filter that changed every frame would repaint the
  // logo on every scroll frame); the layer is rasterised once and only scaled and moved while you scroll
  const logoShadow = "drop-shadow(0 4px 24px rgba(0,0,0,0.65)) drop-shadow(0 1px 8px rgba(254,230,182,0.3))";

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-[90] select-none pointer-events-none"
        style={{ height: navH }}
      >
        {navFadeCss && <style>{navFadeCss}</style>}
        {/* the bar: frosted glass with a rich royal maroon tone, specular light sheen, and golden rim */}
        <motion.div
          {...(scrollDriven ? { initial: "hidden", animate: "visible", variants: barVariants } : {})}
          style={{
            ...(scrollDriven ? {} : { opacity: barFade, y: barY, visibility: barVisibility, willChange: "opacity, transform" }),
            height: navH,
            background:
              "linear-gradient(180deg, rgba(255,235,190,0.12) 0%, rgba(255,255,255,0.02) 45%, transparent 100%), radial-gradient(ellipse 70% 130% at 50% 0%, rgba(139,26,46,0.45) 0%, rgba(90,8,20,0.32) 50%, transparent 85%), linear-gradient(180deg, rgba(46,8,16,0.72) 0%, rgba(20,3,7,0.86) 100%)",
            backdropFilter: "blur(20px) saturate(190%) contrast(105%)",
            WebkitBackdropFilter: "blur(20px) saturate(190%) contrast(105%)",
            boxShadow:
              "inset 0 1px 0 rgba(245,215,127,0.35), inset 0 -1px 0 rgba(212,175,55,0.20), 0 8px 32px -4px rgba(10,1,3,0.65), 0 2px 10px rgba(0,0,0,0.4)",
          }}
          className="nav-phone-bar pointer-events-none absolute inset-x-0 top-0 z-[1] border-b border-[#d4af37]/25"
          aria-hidden="true"
        />

        <nav
          className="navbar nav-phone-links pointer-events-none relative z-[2] h-full w-full select-none"
          aria-label="Festival Navigation"
        >
          {/* three columns: the middle one (the logo's gap) is always exactly centred, however long the words are */}
          <div className="pointer-events-none grid h-full w-full grid-cols-[1fr_auto_1fr] items-center gap-x-1 min-[360px]:gap-x-1.5 sm:gap-x-3.5 md:gap-x-4 px-1.5 min-[360px]:px-2.5 sm:px-6 text-[10px] min-[360px]:text-[11px] tracking-[0.02em] sm:text-[15px] sm:tracking-[0.04em] md:text-[16.5px]">
            <div className="pointer-events-auto flex items-center justify-end gap-1 min-[360px]:gap-1.5 sm:gap-3.5 md:gap-4">
              {LEFT.map((link, idx) => (
                <React.Fragment key={link.label}>
                  {idx > 0 && <Star className="opacity-80 scale-90 hidden sm:block sm:scale-100 sm:opacity-100" />}
                  <NavLink {...link} />
                </React.Fragment>
              ))}
            </div>

            {/* the gap that opens for the logo; the middle star fades out as it widens */}
            <motion.div style={{ width: gapWidth }} className="flex h-6 items-center justify-center overflow-visible">
              <motion.span style={{ opacity: gapStar }} className="flex items-center justify-center">
                <Star />
              </motion.span>
            </motion.div>

            <div className="pointer-events-auto flex items-center justify-start gap-1 min-[360px]:gap-1.5 sm:gap-3.5 md:gap-4">
              {RIGHT.map((link, idx) => (
                <React.Fragment key={link.label}>
                  {idx > 0 && <Star className="opacity-80 scale-90 hidden sm:block sm:scale-100 sm:opacity-100" />}
                  <NavLink {...link} />
                </React.Fragment>
              ))}
            </div>
          </div>
        </nav>
      </header>

      {/* The one Damru logo: large in the hero, small in the middle of the bar. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: rect ? 1 : 0 }}
        transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
        className="pointer-events-none fixed left-0 top-0 z-[96]"
      >
        {dockCss && <style>{dockCss}</style>}
        <motion.button
          type="button"
          onClick={() => scrollToTarget(0, { duration: 1.6 })}
          aria-label="Damru '26, back to top"
          style={{
            ...(dockCss ? {} : { x: logoX, y: logoY, scale: logoScale }),
            width: startW,
            height: rect?.h ?? startW / LOGO_RATIO,
            filter: logoShadow,
            transformOrigin: "50% 50%",
            willChange: "transform",
          }}
          className="pointer-events-auto block cursor-pointer damru-logo-dock focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d7a7]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            fetchPriority="high"
            src={r2("/assets/Group 1.svg")}
            alt="Damru '26"
            draggable={false}
            className="h-full w-full object-contain"
          />
        </motion.button>
      </motion.div>
    </>
  );
}
