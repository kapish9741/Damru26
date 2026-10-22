"use client";

import React, { useEffect, useRef } from "react";

/**
 * Stacked page scroll. A `pin`ned page (only one-screen pages: the hero and Events) stays put once you reach it,
 * and the next page, on a higher layer, slides up over it while it turns translucent. As soon as the next page covers
 * the screen, the pinned page is hidden, so nothing shows through later pages' transparent edges. Pages that are
 * not pinned (the gallery and the castle, which run their own scroll animations) scroll exactly as before; they only
 * sit on a higher layer. Flow layout is unchanged, so nothing moves on the page.
 * A `tall` pinned page (the gallery) scrolls normally until its last screen is in view, and only then stays put:
 * its sticky top is set to (screen height - page height), so its own scroll animations run exactly as before.
 * A `belowNav` page sticks with its top edge at the bottom of the fixed navbar (--nav-h) instead of the top of the
 * screen, so the navbar never covers it; the page before it is hidden once this one has reached that line.
 */
export default function StackedSection({
  z,
  pin = false,
  tall = false,
  belowNav = false,
  children,
}: {
  z: number;
  pin?: boolean;
  tall?: boolean;
  belowNav?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!pin || !el) return;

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
      if (!next) return;
      // the line the next page stops at, then how far it has risen over this one: 0 = not yet, 1 = covers the screen
      const line = next.dataset.belowNav ? navH() : 0;
      const top = next.getBoundingClientRect().top;
      const covered = Math.min(1, Math.max(0, 1 - (top - line) / (vh - line)));
      // the page behind fades to translucent as it is covered, then is hidden once fully covered
      // (opacity 0 as well, since a child that sets its own visibility would otherwise still show through)
      el.style.opacity = top <= line ? "0" : covered > 0 ? (1 - covered * 0.75).toFixed(3) : "";
      el.style.visibility = top <= line ? "hidden" : "";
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
      data-below-nav={belowNav ? "" : undefined}
      className={pin ? "sticky top-0" : "relative"}
      style={{
        zIndex: z,
        boxShadow: z > 1 ? "0 -18px 40px -14px rgba(10, 2, 8, 0.55)" : undefined,
      }}
    >
      {children}
    </div>
  );
}
