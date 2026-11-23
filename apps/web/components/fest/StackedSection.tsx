"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

import { getLenis } from "@/lib/smooth-scroll";

/*
 * All stacked pages share one scroll driver, and it never asks the browser where anything is while scrolling.
 * Each page's resting place in the document (and the height it sticks at) is measured once, and again only when the
 * layout changes (resize, a page's height changing, the navbar's height settling). During a scroll every position is
 * then plain arithmetic from the scroll offset, so a scroll frame does style writes only: no forced style or layout
 * passes. With Lenis running, the driver rides Lenis's own scroll update, so the fades land in the same frame as the
 * scroll itself instead of one frame behind it.
 */
interface Stacked {
  el: HTMLElement;
  /** top of the page in the document, measured as if it were not sticky */
  natTop: number;
  /** the top it sticks at on screen (null when it is not pinned) */
  stickTop: number | null;
  /** re-reads this page's own sizes (viewport, navbar, height) and sets its sticky top */
  measure: (viewportHeight: number) => void;
  /** applies the scroll-scrubbed transition for scroll offset y */
  update: (y: number) => void;
}
const stacked = new Map<HTMLElement, Stacked>();

/** where a page's top is on screen at scroll offset y: it scrolls with the page until it reaches its sticky line */
function screenTop(s: Stacked, y: number) {
  const top = s.natTop - y;
  return s.stickTop === null ? top : Math.max(s.stickTop, top);
}

function run(y: number) {
  stacked.forEach((s) => s.update(y));
}

/**
 * Where every page rests in the document, worked out from the sizes of the pages in front of it (one layout read, and
 * nothing is changed or restored, so it costs one layout instead of three). Returns null if the pages are not plain
 * stacked blocks (margins that could collapse, an unexpected parent), and the caller then measures the slow way.
 */
function restingTops(list: Stacked[]) {
  const memo = new Map<Element, number>();
  const top = (el: HTMLElement): number | null => {
    const known = memo.get(el);
    if (known !== undefined) return known;
    const parent = el.parentElement;
    if (!parent) return null;
    let prev = el.previousElementSibling as HTMLElement | null;
    while (prev && /^(fixed|absolute)$/.test(getComputedStyle(prev).position)) prev = prev.previousElementSibling as HTMLElement | null;
    const own = getComputedStyle(el);
    const marginTop = parseFloat(own.marginTop) || 0;
    let value: number;
    if (prev) {
      const before = top(prev);
      if (before === null) return null;
      const marginBottom = parseFloat(getComputedStyle(prev).marginBottom) || 0;
      if (marginTop !== 0 && marginBottom !== 0) return null; // these would collapse into one gap
      value = before + prev.offsetHeight + marginBottom + marginTop;
    } else {
      if (marginTop !== 0) return null;
      let base = 0;
      for (let n: HTMLElement | null = parent; n; n = n.offsetParent as HTMLElement | null) base += n.offsetTop;
      const inner = getComputedStyle(parent);
      value = base + parent.clientTop + (parseFloat(inner.paddingTop) || 0);
    }
    memo.set(el, value);
    return value;
  };
  const tops: number[] = [];
  for (const s of list) {
    const t = top(s.el);
    if (t === null) return null;
    tops.push(t);
  }
  return tops;
}

let smallViewport: HTMLElement | null = null;

/** measures every page's resting place: lets the sticky ones sit in the flow for a moment, reads, puts them back */
function measureAll() {
  const list = [...stacked.values()];
  const viewportHeight = smallViewport?.offsetHeight ?? window.innerHeight;
  list.forEach((s) => s.measure(viewportHeight));
  const fast = restingTops(list);
  if (fast) {
    list.forEach((s, i) => (s.natTop = fast[i] as number));
    run(window.scrollY);
    return;
  }
  const saved = list.map((s) => [s.el.style.position, s.el.style.top] as const);
  list.forEach((s) => {
    s.el.style.position = "relative";
    s.el.style.top = "auto";
  });
  list.forEach((s) => {
    let top = 0;
    for (let n: HTMLElement | null = s.el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
    s.natTop = top;
  });
  list.forEach((s, i) => {
    s.el.style.position = saved[i]![0];
    s.el.style.top = saved[i]![1];
  });
  run(window.scrollY);
}

let remeasureFrame = 0;
let remeasureTimer = 0;
let resumeTimer = 0;
let lastScrollAt = -Infinity;
const SETTLE_MS = 160;

function resumeAfterScroll() {
  if (resumeTimer) return;
  const wait = () => {
    const remaining = SETTLE_MS - (performance.now() - lastScrollAt);
    if (remaining > 0) {
      resumeTimer = window.setTimeout(wait, remaining + 1);
    } else {
      resumeTimer = 0;
      run(window.scrollY);
    }
  };
  resumeTimer = window.setTimeout(wait, SETTLE_MS);
}

function remeasureSoon() {
  if (remeasureFrame || remeasureTimer) return;
  // Measuring sticky positions can force layout. Let active scrolling settle before reading the new geometry.
  const sinceScroll = performance.now() - lastScrollAt;
  if (sinceScroll < SETTLE_MS) {
    remeasureTimer = window.setTimeout(() => {
      remeasureTimer = 0;
      remeasureSoon();
    }, SETTLE_MS - sinceScroll + 10);
    return;
  }
  remeasureFrame = requestAnimationFrame(() => {
    remeasureFrame = 0;
    // Scrolling can begin after a resize has already queued a measurement.
    if (smallViewport && performance.now() - lastScrollAt < SETTLE_MS) remeasureSoon();
    else measureAll();
  });
}

// scroll sources: Lenis's update when it is running (same frame as the scroll), the native scroll event otherwise
let hooked: ReturnType<typeof getLenis> = null;
let unhook: (() => void) | null = null;
function hookLenis() {
  const lenis = getLenis();
  if (lenis === hooked) return;
  unhook?.();
  unhook = null;
  hooked = lenis;
  if (lenis)
    unhook = lenis.on("scroll", (l: { scroll: number }) => {
      lastScrollAt = performance.now();
      run(l.scroll);
    });
}
const onNativeScroll = () => {
  lastScrollAt = performance.now();
  hookLenis();
  if (!hooked) run(window.scrollY);
};
let navH = "";
const layoutWatch = {
  ro: null as ResizeObserver | null,
  mo: null as MutationObserver | null,
};
function addStacked(s: Stacked) {
  if (stacked.size === 0) {
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    // a page's height changing (images, fonts, the book) moves every page after it
    layoutWatch.ro = new ResizeObserver(remeasureSoon);
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches && CSS.supports("height", "100svh")) {
      // Match the viewport unit used by the sections. Expanding or collapsing the browser toolbar
      // leaves this size alone, while rotating the screen or resizing the window still updates it.
      smallViewport = document.createElement("div");
      smallViewport.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100svh;visibility:hidden;pointer-events:none";
      document.body.append(smallViewport);
      layoutWatch.ro.observe(smallViewport);
    } else {
      window.addEventListener("resize", remeasureSoon);
    }
    // the navbar publishes its height as --nav-h on <html>, and it settles after the pages have mounted
    layoutWatch.mo = new MutationObserver(() => {
      const h = document.documentElement.style.getPropertyValue("--nav-h");
      if (h !== navH) {
        navH = h;
        remeasureSoon();
      }
    });
    layoutWatch.mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    hookLenis();
  }
  stacked.set(s.el, s);
  layoutWatch.ro?.observe(s.el);
  measureAll();
  return () => {
    stacked.delete(s.el);
    layoutWatch.ro?.unobserve(s.el);
    if (stacked.size === 0) {
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("resize", remeasureSoon);
      layoutWatch.ro?.disconnect();
      layoutWatch.mo?.disconnect();
      layoutWatch.ro = layoutWatch.mo = null;
      smallViewport?.remove();
      smallViewport = null;
      unhook?.();
      unhook = null;
      hooked = null;
      cancelAnimationFrame(remeasureFrame);
      remeasureFrame = 0;
      window.clearTimeout(remeasureTimer);
      remeasureTimer = 0;
      window.clearTimeout(resumeTimer);
      resumeTimer = 0;
    }
  };
}

/**
 * Stacked page scroll.
 * A `pin`ned page stays put once you reach it, and the next page, on a higher layer,
 * slides up over it while it turns translucent.
 *
 * Each pinned page can have a natural reading spacer in the document flow, giving it a stable
 * resting state where users can comfortably read and interact without small scroll movements
 * revealing the following page.
 *
 * Built on native CSS sticky positioning and Lenis inertial scrolling for butter-smooth 120 FPS performance.
 */
export default function StackedSection({
  z,
  pin = false,
  tall = false,
  belowNav = false,
  quietTransition = false,
  spacer,
  bg,
  children,
}: {
  z: number;
  pin?: boolean;
  tall?: boolean;
  belowNav?: boolean;
  /** Keep decorative layers still while this section slides in or is covered. */
  quietTransition?: boolean;
  spacer?: string | boolean;
  /** the page's base colour or gradient, painted behind everything so a page is never a bare black hole while its art loads */
  bg?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones scroll on the browser's own thread, ahead of the page's JavaScript, so a fade or shrink that JavaScript
    // sets from the scroll position always trails the scroll by a frame or more, which reads as jitter. On touch
    // devices the pages just slide over each other (native sticky, on the compositor); the scroll-driven fade, shrink
    // and light effects are for devices with a mouse, where the scroll is smoothed in JavaScript and they stay in step.
    const touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    // GSAP easing curves for the scroll-scrubbed transition
    const easeIn = gsap.parseEase("power2.out");
    const easeBack = gsap.parseEase("power2.in");
    // Phones: a pinned page held as its own GPU layer (will-change) for fades that never run on touch only costs
    // memory, and when iOS Safari runs short it drops those big layers and repaints them as they come back, which
    // shows as blank frames and flicker while scrolling. Without the hint the browser keeps only what it needs.
    if (touch) el.style.willChange = "auto";
    const fx = fxRef.current;
    const veil = fx?.children[0] as HTMLElement | undefined;
    const glow = fx?.children[1] as HTMLElement | undefined;
    const line = fx?.children[2] as HTMLElement | undefined;
    const streak = fx?.children[3] as HTMLElement | undefined;
    let fxShown = false;

    let cachedVh = window.innerHeight;
    let cachedNavH = 0;
    let cachedHeight = 0;

    let stickTop: number | null = null;

    const measureLayout = (viewportHeight: number) => {
      cachedVh = viewportHeight;
      cachedNavH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
      cachedHeight = el.offsetHeight;
    };

    const applyTop = () => {
      const stick = belowNav ? cachedNavH : 0;
      const top = tall ? Math.min(stick, cachedVh - cachedHeight) : stick;
      stickTop = top;
      const targetTop = `${top}px`;
      if (el.style.top !== targetTop) {
        el.style.top = targetTop;
      }
    };

    // write: the scroll-scrubbed transition between pages (style writes only, no reads)
    const write = (own: number, top: number | null) => {
      // ---- this page arriving: a dusk veil lifts, a rose glow fades and a gold light sweeps along its top edge
      if (fx && veil && glow && line && streak && !reduce && !touch) {
        const stick = belowNav ? cachedNavH : 0;
        const e = Math.min(1, Math.max(0, 1 - (own - stick) / (cachedVh - stick))); // 0 below the screen, 1 settled
        const entering = e > 0 && e < 1;
        if (entering) {
          const lit = easeIn(e);
          veil.style.opacity = (1 - lit).toFixed(3);
          glow.style.opacity = ((1 - e) * 0.95).toFixed(3);
          line.style.opacity = Math.min(1, Math.sin(Math.PI * e) * 1.6).toFixed(3);
          streak.style.opacity = Math.min(1, Math.sin(Math.PI * e) * 2).toFixed(3);
          streak.style.transform = `translate3d(${(-60 + easeBack(e) * 190).toFixed(1)}%,0,0)`;
          if (!fxShown) {
            fx.style.visibility = "visible";
            fxShown = true;
          }
        } else if (fxShown) {
          fx.style.visibility = "hidden";
          fxShown = false;
        }
      }

      // ---- the page behind: fades (and, from the Events page on, recedes in depth) as the next page covers it
      if (!pin) return;
      const next = el.nextElementSibling as HTMLElement | null;
      if (top === null || !next) return;
      const lineTop = next.dataset.belowNav === "true" ? cachedNavH : 0;
      const covered = Math.min(1, Math.max(0, 1 - (top - lineTop) / (cachedVh - lineTop)));

      // Hysteresis buffer (14px): prevents rapid visibility/opacity toggling at the boundary
      const isCurrentlyHidden = el.dataset.stackHidden !== undefined;
      const shouldHide = isCurrentlyHidden ? top <= lineTop + 14 : top <= lineTop;

      if (touch) {
        // Phones: a covered page stays painted behind the page on top of it. Hiding it (visibility or opacity) meant
        // the browser had to repaint the whole page when it came back into view, which flashed blank on the way up.
        // Pause its animations and remove covered controls from keyboard navigation while keeping the layer painted.
        if (shouldHide !== isCurrentlyHidden) {
          if (shouldHide) el.dataset.stackHidden = "";
          else delete el.dataset.stackHidden;
          el.inert = shouldHide;
        }
        return;
      }

      const targetOpacity = shouldHide ? "0" : covered > 0 ? (1 - covered * 0.75).toFixed(3) : "";
      if (el.style.opacity !== targetOpacity) {
        el.style.opacity = targetOpacity;
      }
      // the landing page (z=1) keeps its own look; later pages sink back into the dark as they are covered
      if (z > 1 && !reduce) {
        const target = covered > 0 && !shouldHide ? `translate3d(0,${(-covered * 2.4).toFixed(2)}vh,0) scale(${(1 - 0.07 * covered).toFixed(4)})` : "";
        if (el.style.transform !== target) el.style.transform = target;
      }

      const targetVis = shouldHide ? "hidden" : "";
      if (el.style.visibility !== targetVis) {
        el.style.visibility = targetVis;
        // a covered page's CSS animations would otherwise keep ticking (and recalculating styles) every frame
        if (shouldHide) el.dataset.stackHidden = "";
        else delete el.dataset.stackHidden;
      }
    };
    if (fx) fx.style.visibility = "hidden";

    const self: Stacked = {
      el,
      natTop: 0,
      stickTop: null,
      measure: (viewportHeight) => {
        measureLayout(viewportHeight);
        if (pin) applyTop();
        self.stickTop = pin ? stickTop : null;
      },
      update: (y) => {
        const nextEl = el.nextElementSibling as HTMLElement | null;
        const next = nextEl ? stacked.get(nextEl) : undefined;
        const nextTop = next ? screenTop(next, y) : nextEl ? nextEl.getBoundingClientRect().top : null;
        const own = screenTop(self, y);
        if (quietTransition) {
          const arrivalTop = self.stickTop ?? (belowNav ? cachedNavH : 0);
          const coverTop = nextEl?.dataset.belowNav === "true" ? cachedNavH : 0;
          const entering = own < cachedVh && own > arrivalTop;
          const leaving = nextTop !== null && nextTop < cachedVh && nextTop > coverTop;
          const transitioning = (entering || leaving) && performance.now() - lastScrollAt < SETTLE_MS;
          if (transitioning !== el.hasAttribute("data-stack-transitioning")) {
            el.toggleAttribute("data-stack-transitioning", transitioning);
          }
          if (transitioning) resumeAfterScroll();
        }
        write(own, nextTop);
        // a page that has not reached the screen yet pauses its CSS animations too (see globals.css)
        const below = own > cachedVh + 80;
        if (below !== "offscreen" in el.dataset) {
          if (below) el.dataset.offscreen = "";
          else delete el.dataset.offscreen;
        }
      },
    };
    const removeStacked = addStacked(self);
    return () => {
      removeStacked();
      if (touch && pin) el.inert = false;
      el.removeAttribute("data-stack-transitioning");
      el.style.transform = "";
    };
  }, [pin, tall, belowNav, quietTransition, z]);

  return (
    <div
      ref={ref}
      data-stack-layer=""
      data-below-nav={belowNav ? "true" : undefined}
      className={pin ? "sticky top-0" : "relative"}
      style={{
        zIndex: z,
        background: bg,
        // pinned pages fade as the next page covers them: keep that fade on the GPU instead of repainting the page
        willChange: pin ? "opacity, transform" : undefined,
        transformOrigin: tall ? "50% 100%" : "50% 40%",
        boxShadow: z > 1 ? "0 -18px 40px -14px rgba(10, 2, 8, 0.55)" : undefined,
        marginBottom: typeof spacer === "string" ? spacer : spacer ? "45vh" : undefined,
      }}
    >
      {children}
      {z > 1 && !quietTransition && (
        <div ref={fxRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[60] overflow-hidden" style={{ visibility: "hidden" }}>
          <div className="absolute inset-0" style={{ opacity: 0, background: "linear-gradient(to bottom, color-mix(in srgb, var(--damru-night) 72%, transparent), color-mix(in srgb, var(--damru-plum) 50%, transparent) 45%, color-mix(in srgb, var(--damru-night) 38%, transparent))" }} />
          <div className="absolute inset-x-0 top-0 h-[34vh]" style={{ opacity: 0, background: "linear-gradient(to bottom, color-mix(in srgb, var(--damru-rose) 55%, transparent), color-mix(in srgb, var(--damru-orange) 18%, transparent) 55%, transparent)" }} />
          <div className="absolute inset-x-0 top-0 h-[2px]" style={{ opacity: 0, background: "linear-gradient(90deg, transparent, var(--damru-gold) 20%, var(--damru-orange) 50%, var(--damru-gold) 80%, transparent)" }} />
          <div className="absolute top-0 h-[3px] w-[38%]" style={{ opacity: 0, background: "linear-gradient(90deg, transparent, var(--damru-cream), transparent)", boxShadow: "0 0 18px 4px color-mix(in srgb, var(--damru-gold) 70%, transparent)", willChange: "transform, opacity" }} />
        </div>
      )}
    </div>
  );
}
