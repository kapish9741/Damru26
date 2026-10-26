"use client";

import React, { useEffect, useRef } from "react";

/*
 * All stacked pages share one scroll listener. On each scroll it first reads every page's position, then writes
 * every fade, so the browser recalculates styles at most once per frame instead of once per page (reading a
 * position right after another page wrote its opacity forces a fresh style + layout pass every time).
 */
interface Stacked {
  read: () => number | null;
  write: (top: number | null) => void;
}
const stacked = new Set<Stacked>();
let reads: (number | null)[] = [];
const onStackScroll = () => {
  const list = [...stacked];
  reads = list.map((s) => s.read());
  list.forEach((s, i) => s.write(reads[i] ?? null));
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

  useEffect(() => {
    const el = ref.current;
    if (!el || !pin) return;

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
    applyTop();

    // read: where the next page is (layout read only, no writes)
    const read = () => {
      const next = el.nextElementSibling as HTMLElement | null;
      return next ? next.getBoundingClientRect().top : null;
    };
    // write: fade and hide this page as the next one covers it (style writes only, no reads)
    const write = (top: number | null) => {
      const next = el.nextElementSibling as HTMLElement | null;
      if (top === null || !next) return;
      const line = next.dataset.belowNav === "true" ? cachedNavH : 0;
      const covered = Math.min(1, Math.max(0, 1 - (top - line) / (cachedVh - line)));

      // Hysteresis buffer (14px): prevents rapid visibility/opacity toggling at the boundary
      const isCurrentlyHidden = el.style.visibility === "hidden";
      const shouldHide = isCurrentlyHidden ? top <= line + 14 : top <= line;

      const targetOpacity = shouldHide ? "0" : covered > 0 ? (1 - covered * 0.75).toFixed(3) : "";
      if (el.style.opacity !== targetOpacity) {
        el.style.opacity = targetOpacity;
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

    const onResize = () => {
      measureLayout();
      applyTop();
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
    };
  }, [pin, tall, belowNav]);

  return (
    <div
      ref={ref}
      data-below-nav={belowNav ? "true" : undefined}
      className={pin ? "sticky top-0" : "relative"}
      style={{
        zIndex: z,
        // pinned pages fade as the next page covers them: keep that fade on the GPU instead of repainting the page
        willChange: pin ? "opacity" : undefined,
        boxShadow: z > 1 ? "0 -18px 40px -14px rgba(10, 2, 8, 0.55)" : undefined,
        marginBottom: typeof spacer === "string" ? spacer : spacer ? "45vh" : undefined,
      }}
    >
      {children}
    </div>
  );
}
