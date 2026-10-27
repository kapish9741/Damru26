"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

/*
 * All stacked pages share one scroll listener. On each scroll it first reads every page's position, then writes
 * every fade, so the browser recalculates styles at most once per frame instead of once per page (reading a
 * position right after another page wrote its opacity forces a fresh style + layout pass every time).
 */
interface Reading {
  /** where the next page is (null when there is none) */
  next: number | null;
  /** where this page itself is */
  own: number;
}
interface Stacked {
  read: () => Reading;
  write: (r: Reading) => void;
}
const stacked = new Set<Stacked>();
let reads: Reading[] = [];
const onStackScroll = () => {
  const list = [...stacked];
  reads = list.map((s) => s.read());
  list.forEach((s, i) => s.write(reads[i] as Reading));
};
function addStacked(s: Stacked) {
  if (stacked.size === 0) window.addEventListener("scroll", onStackScroll, { passive: true });
  stacked.add(s);
  return () => {
    stacked.delete(s);
    if (stacked.size === 0) window.removeEventListener("scroll", onStackScroll);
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
  spacer,
  children,
}: {
  z: number;
  pin?: boolean;
  tall?: boolean;
  belowNav?: boolean;
  spacer?: string | boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // GSAP easing curves for the scroll-scrubbed transition
    const easeIn = gsap.parseEase("power2.out");
    const easeBack = gsap.parseEase("power2.in");
    const fx = fxRef.current;
    const veil = fx?.children[0] as HTMLElement | undefined;
    const glow = fx?.children[1] as HTMLElement | undefined;
    const line = fx?.children[2] as HTMLElement | undefined;
    const streak = fx?.children[3] as HTMLElement | undefined;
    let fxShown = false;

    let cachedVh = window.innerHeight;
    let cachedNavH = 0;
    let cachedHeight = el.offsetHeight;

    const measureLayout = () => {
      cachedVh = window.innerHeight;
      cachedNavH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
      cachedHeight = el.offsetHeight;
    };
    measureLayout();

    const applyTop = () => {
      const stick = belowNav ? cachedNavH : 0;
      const targetTop = tall
        ? `${Math.min(stick, cachedVh - cachedHeight)}px`
        : belowNav
          ? `${stick}px`
          : "0px";
      if (el.style.top !== targetTop) {
        el.style.top = targetTop;
      }
    };
    if (pin) applyTop();

    // read: where the next page and this page are (layout reads only, no writes)
    const read = (): Reading => {
      const next = el.nextElementSibling as HTMLElement | null;
      return { next: next ? next.getBoundingClientRect().top : null, own: el.getBoundingClientRect().top };
    };
    // write: the scroll-scrubbed transition between pages (style writes only, no reads)
    const write = ({ next: top, own }: Reading) => {
      // ---- a page still below the screen keeps its CSS animations paused until it is about to come into view
      const below = own > cachedVh + 80;
      if (below !== ("offscreen" in el.dataset)) {
        if (below) el.dataset.offscreen = "";
        else delete el.dataset.offscreen;
      }

      // ---- this page arriving: a dusk veil lifts, a rose glow fades and a gold light sweeps along its top edge
      if (fx && veil && glow && line && streak && !reduce) {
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
      const isCurrentlyHidden = el.style.visibility === "hidden";
      const shouldHide = isCurrentlyHidden ? top <= lineTop + 14 : top <= lineTop;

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
    const update = () => write(read());
    if (fx) fx.style.visibility = "hidden";

    const onResize = () => {
      measureLayout();
      if (pin) applyTop();
      update();
    };

    update();
    const removeStacked = addStacked({ read, write });
    window.addEventListener("resize", onResize);
    // a tall page's height can change after load (images, fonts), which moves where it should stop
    const resize = tall
      ? new ResizeObserver(([entry]) => {
          if (entry) {
            cachedHeight = entry.borderBoxSize?.[0]?.blockSize || el.offsetHeight;
            applyTop();
          }
        })
      : null;
    resize?.observe(el);
    return () => {
      removeStacked();
      window.removeEventListener("resize", onResize);
      resize?.disconnect();
      el.style.transform = "";
    };
  }, [pin, tall, belowNav, z]);

  return (
    <div
      ref={ref}
      data-below-nav={belowNav ? "true" : undefined}
      className={pin ? "sticky top-0" : "relative"}
      style={{
        zIndex: z,
        // pinned pages fade as the next page covers them: keep that fade on the GPU instead of repainting the page
        willChange: pin ? "opacity, transform" : undefined,
        transformOrigin: tall ? "50% 100%" : "50% 40%",
        boxShadow: z > 1 ? "0 -18px 40px -14px rgba(10, 2, 8, 0.55)" : undefined,
        marginBottom: typeof spacer === "string" ? spacer : spacer ? "45vh" : undefined,
      }}
    >
      {children}
      {z > 1 && (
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
