"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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

type SectionTheme = "home" | "events" | "gallery" | "sponsors" | "contact";

interface ThemeVariant {
  background: string;
  boxShadow: string;
  backdropFilter: string;
}

const THEMES: Record<
  SectionTheme,
  {
    merged: ThemeVariant;
    translucent: ThemeVariant;
  }
> = {
  home: {
    merged: {
      background: "transparent",
      boxShadow: "none",
      backdropFilter: "none",
    },
    translucent: {
      background:
        "linear-gradient(to bottom, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 100%), rgba(32,10,18,0.40)",
      boxShadow:
        "inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(255,255,255,0.08), 0 12px 32px -12px rgba(20,4,14,0.55)",
      backdropFilter: "blur(22px) saturate(1.8)",
    },
  },
  events: {
    merged: {
      background: "#140505",
      boxShadow: "none",
      backdropFilter: "none",
    },
    translucent: {
      background:
        "linear-gradient(to bottom, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 100%), rgba(62,14,48,0.52)",
      boxShadow:
        "inset 0 1px 0 rgba(254,208,155,0.40), inset 0 -1px 0 rgba(215,172,104,0.15), 0 12px 32px -12px rgba(45,6,32,0.65)",
      backdropFilter: "blur(22px) saturate(1.8)",
    },
  },
  gallery: {
    merged: {
      background: "#000b39",
      boxShadow: "none",
      backdropFilter: "none",
    },
    translucent: {
      background:
        "linear-gradient(to bottom, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 100%), rgba(2,20,68,0.52)",
      boxShadow:
        "inset 0 1px 0 rgba(210,230,255,0.38), inset 0 -1px 0 rgba(1,30,99,0.35), 0 12px 32px -12px rgba(0,10,45,0.70)",
      backdropFilter: "blur(22px) saturate(1.8)",
    },
  },
  sponsors: {
    merged: {
      background: "#180c14",
      boxShadow: "none",
      backdropFilter: "none",
    },
    translucent: {
      background:
        "linear-gradient(to bottom, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 100%), rgba(42,16,22,0.52)",
      boxShadow:
        "inset 0 1px 0 rgba(254,208,155,0.40), inset 0 -1px 0 rgba(140,40,30,0.20), 0 12px 32px -12px rgba(25,5,12,0.65)",
      backdropFilter: "blur(22px) saturate(1.8)",
    },
  },
  contact: {
    merged: {
      background: "#2e1205",
      boxShadow: "none",
      backdropFilter: "none",
    },
    translucent: {
      background:
        "linear-gradient(to bottom, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.06) 100%), rgba(68,26,10,0.52)",
      boxShadow:
        "inset 0 1px 0 rgba(255,209,107,0.42), inset 0 -1px 0 rgba(180,90,30,0.20), 0 12px 32px -12px rgba(35,10,3,0.65)",
      backdropFilter: "blur(22px) saturate(1.8)",
    },
  },
};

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

function NavLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        scrollToTarget(href);
      }}
      className="group relative px-2.5 py-1 sm:px-3 sm:py-1 rounded-full font-semibold text-[#e8d7a7] transition-all duration-200 [text-shadow:0_1px_3px_rgba(0,0,0,0.9),0_2px_8px_rgba(0,0,0,0.7)] hover:text-[#fff5db] hover:bg-white/[0.07] hover:shadow-[inset_0_1px_0_rgba(245,215,127,0.3),0_0_12px_rgba(212,175,55,0.22)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8d7a7]"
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
  const progress = useMotionValue<number>(0);

  const [currentTheme, setCurrentTheme] = useState<SectionTheme>("home");
  const [isMerged, setIsMerged] = useState<boolean>(true);

  const updateTheme = useCallback(() => {
    const navHeight =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--nav-h"),
      ) || (compact ? 54 : 68);
    const line = navHeight + 8;
    const vh = window.innerHeight;

    const contactEl = document.getElementById("contact");
    const sponsorsEl = document.getElementById("sponsors");
    const galleryEl = document.getElementById("gallery");
    const eventsEl = document.getElementById("events");

    const c = contactEl?.getBoundingClientRect();
    const s = sponsorsEl?.getBoundingClientRect();
    const g = galleryEl?.getBoundingClientRect();
    const e = eventsEl?.getBoundingClientRect();

    // 1. Contact Section
    if (c && c.top <= line) {
      setCurrentTheme("contact");
      setIsMerged(true);
      return;
    }

    // 2. Sponsors Section
    if (s && s.top <= line) {
      const isContactRising = c && c.top < vh - 10;
      if (isContactRising) {
        setCurrentTheme(c.top < vh * 0.55 ? "contact" : "sponsors");
        setIsMerged(false);
      } else {
        setCurrentTheme("sponsors");
        setIsMerged(true);
      }
      return;
    }

    // 3. Gallery Section
    if (g && g.top <= line) {
      const isSponsorsRising = s && s.top < vh - 10;
      if (isSponsorsRising) {
        setCurrentTheme(s.top < vh * 0.55 ? "sponsors" : "gallery");
        setIsMerged(false);
      } else {
        setCurrentTheme("gallery");
        setIsMerged(true);
      }
      return;
    }

    // 4. Events Section
    if (e && e.top <= line) {
      const isGalleryRising = g && g.top < vh - 10;
      if (isGalleryRising) {
        setCurrentTheme(g.top < vh * 0.55 ? "gallery" : "events");
        setIsMerged(false);
      } else {
        setCurrentTheme("events");
        setIsMerged(true);
      }
      return;
    }

    // 5. Home / Hero Section
    if (e && e.top < vh - 10) {
      // Events is rising over Home
      setCurrentTheme(e.top < vh * 0.55 ? "events" : "home");
      setIsMerged(false);
    } else {
      // Home covers screen
      setCurrentTheme("home");
      setIsMerged(true);
    }
  }, [compact]);

  useEffect(() => {
    updateTheme();
    window.addEventListener("scroll", updateTheme, { passive: true });
    window.addEventListener("resize", updateTheme);
    return () => {
      window.removeEventListener("scroll", updateTheme);
      window.removeEventListener("resize", updateTheme);
    };
  }, [updateTheme]);

  useMotionValueEvent(scrollY, "change", (v) => {
    progress.set(ease(clamp01(v / rangeRef.current)));
    updateTheme();
  });
  useEffect(() => {
    progress.set(ease(clamp01(window.scrollY / rangeRef.current)));
  }, [progress, rect]);

  const gapWidth = useTransform(progress, (e) => lerp(compact ? 8 : 12, slotW, e));
  const gapStar = useTransform(progress, [0, 0.35], [1, 0]);
  const barOpacity = useTransform(progress, [0, 0.5], [0.82, 1]);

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

  const activeStyle = isMerged
    ? THEMES[currentTheme].merged
    : THEMES[currentTheme].translucent;

  return (
    <>
      {/* the bar: completely merges with the page color when a page covers the screen, and turns translucent frosted glass while scrolling when no page covers the screen */}
      <motion.div
        style={{
          opacity: barOpacity,
          height: navH,
          background: activeStyle.background,
          backdropFilter: activeStyle.backdropFilter,
          WebkitBackdropFilter: activeStyle.backdropFilter,
          boxShadow: activeStyle.boxShadow,
          transition:
            "background 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s cubic-bezier(0.16, 1, 0.3, 1), backdrop-filter 0.45s cubic-bezier(0.16, 1, 0.3, 1), -webkit-backdrop-filter 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className={`pointer-events-none fixed inset-x-0 top-0 z-[90] transition-[border-color] duration-500 ${
          isMerged ? "border-b border-transparent" : "border-b border-[#d4af37]/25"
        }`}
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
            <Star className="opacity-80 scale-90 sm:scale-100 sm:opacity-100" />
            <NavLink {...LEFT[1]!} />
          </div>

          {/* the gap that opens for the logo; the middle star fades out as it widens */}
          <motion.div style={{ width: gapWidth }} className="flex h-6 items-center justify-center overflow-visible">
            <motion.span style={{ opacity: gapStar }} className="flex items-center justify-center">
              <Star />
            </motion.span>
          </motion.div>

          <div className="pointer-events-auto flex items-center justify-start gap-1.5 sm:gap-3.5 md:gap-4">
            <NavLink {...RIGHT[0]!} />
            <Star className="opacity-80 scale-90 sm:scale-100 sm:opacity-100" />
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
