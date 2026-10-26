"use client";

import React, { useEffect, useRef } from "react";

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

    let frame = 0;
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

    const update = () => {
      frame = 0;
      const next = el.nextElementSibling as HTMLElement | null;
      if (next) {
        const isNextBelowNav = next.dataset.belowNav === "true" || next.hasAttribute("data-below-nav");
        const line = isNextBelowNav ? cachedNavH : 0;
        const top = next.getBoundingClientRect().top;
        const covered = Math.min(1, Math.max(0, 1 - (top - line) / (cachedVh - line)));

        const targetOpacity = top <= line + 1 ? "0" : covered > 0 ? (1 - covered * 0.75).toFixed(3) : "";
        if (el.style.opacity !== targetOpacity) {
          el.style.opacity = targetOpacity;
        }

        const targetVis = top <= line + 1 ? "hidden" : "";
        if (el.style.visibility !== targetVis) {
          el.style.visibility = targetVis;
        }

        if (top >= cachedVh) {
          if (next.style.visibility !== "hidden") next.style.visibility = "hidden";
        } else if (next.style.visibility === "hidden") {
          next.style.visibility = "";
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const onResize = () => {
      measureLayout();
      applyTop();
      onScroll();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    // a tall page's height can change after load (images, fonts), which moves where it should stop
    const resize = tall
      ? new ResizeObserver(([entry]) => {
          if (entry) {
            cachedHeight = entry.borderBoxSize?.[0]?.blockSize || el.offsetHeight;
            applyTop();
            onScroll();
          }
        })
      : null;
    resize?.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resize?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pin, tall, belowNav]);

  return (
    <div
      ref={ref}
      data-below-nav={belowNav ? "true" : undefined}
      className={pin ? "sticky top-0" : "relative"}
      style={{
        zIndex: z,
        boxShadow: z > 1 ? "0 -18px 40px -14px rgba(10, 2, 8, 0.55)" : undefined,
        marginBottom: typeof spacer === "string" ? spacer : spacer ? "45vh" : undefined,
      }}
    >
      {children}
    </div>
  );
}
