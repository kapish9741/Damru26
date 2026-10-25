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
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
      // where this page sticks: the top of the screen, or the bottom edge of the navbar
      const stick = belowNav ? navH() : 0;
      if (tall) el.style.top = `${Math.min(stick, vh - el.offsetHeight)}px`;
      else if (belowNav) el.style.top = `${stick}px`;
      const next = el.nextElementSibling as HTMLElement | null;
      if (next) {
        // the line the next page stops at, then how far it has risen over this one: 0 = not yet, 1 = covers the screen
        const isNextBelowNav = next.dataset.belowNav === "true" || next.hasAttribute("data-below-nav");
        const line = isNextBelowNav ? navH() : 0;
        const top = next.getBoundingClientRect().top;
        const covered = Math.min(1, Math.max(0, 1 - (top - line) / (vh - line)));
        // the page behind fades to translucent as it is covered, then is hidden once fully covered
        // (opacity 0 as well, since a child that sets its own visibility would otherwise still show through)
        el.style.opacity = top <= line + 1 ? "0" : covered > 0 ? (1 - covered * 0.75).toFixed(3) : "";
        el.style.visibility = top <= line + 1 ? "hidden" : "";

        // Keep next element completely hidden while strictly below viewport,
        // so its top box shadow cannot peek into view before it begins stacking
        if (top >= vh) {
          next.style.visibility = "hidden";
        } else if (next.style.visibility === "hidden") {
          next.style.visibility = "";
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // a tall page's height can change after load (images, fonts), which moves where it should stop
    const resize = tall ? new ResizeObserver(onScroll) : null;
    resize?.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
