"use client";

import React, { useEffect, useRef } from "react";

/**
 * Stacked page scroll. A `pin`ned page (only one-screen pages: the hero and Events) stays put once you reach it,
 * and the next page, on a higher layer, slides up over it while it dims a little. As soon as the next page covers
 * the screen, the pinned page is hidden, so nothing shows through later pages' transparent edges. Pages that are
 * not pinned (the gallery and the castle, which run their own scroll animations) scroll exactly as before; they only
 * sit on a higher layer. Flow layout is unchanged, so nothing moves on the page.
 */
export default function StackedSection({
  z,
  pin = false,
  children,
}: {
  z: number;
  pin?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const shade = shadeRef.current;
    if (!pin || !el || !shade) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const next = el.nextElementSibling as HTMLElement | null;
      if (!next) return;
      // how far the next page has risen over this one: 0 = not yet, 1 = covers the screen
      const vh = window.innerHeight;
      const top = next.getBoundingClientRect().top;
      const covered = Math.min(1, Math.max(0, 1 - top / vh));
      shade.style.opacity = (covered * 0.55).toFixed(3);
      el.style.visibility = top <= 0 ? "hidden" : "";
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pin]);

  return (
    <div
      ref={ref}
      className={pin ? "sticky top-0" : "relative"}
      style={{
        zIndex: z,
        boxShadow: z > 1 ? "0 -18px 40px -14px rgba(10, 2, 8, 0.55)" : undefined,
      }}
    >
      {children}
      {pin && (
        <div
          ref={shadeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[999] bg-[#0b0306]"
          style={{ opacity: 0 }}
        />
      )}
    </div>
  );
}
