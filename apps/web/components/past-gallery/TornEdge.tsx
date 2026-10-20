"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./TornEdge.module.css";

/** Vertical slices of the sheet; each opens a beat after its left neighbour, so the tear travels across. */
const SLICES = 28;

/**
 * Your torn paper (/tornpaper.svg: its paper + mask layers are rendered, with a baked-in soft shadow, to
 * /tornpaper.webp) laid across the Events -> Past Gallery seam. The seam sits on the line where the paper's
 * top and bottom edges overlap, so the skyline's straight cut stays hidden at every scroll position.
 *
 * Scrolling in tears the sheet open from the left: the strip is cut into SLICES columns that scale out
 * from the seam line in sequence, scrubbed by ScrollTrigger so it runs forward and back with the
 * scrollbar. Nothing is offset or rotated, so the sheet never slides off the seam it is hiding.
 */
export default function TornEdge() {
  const seamRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const seam = seamRef.current;
    const strip = stripRef.current;
    if (!seam || !strip) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const slices = gsap.utils.toArray<HTMLElement>(`.${styles.slice}`, strip);
      const lead = 0.4; // fraction of the scroll over which the tear front crosses the sheet; each slice then opens over the remaining 0.6
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: seam, start: "top bottom", end: "top 12%", scrub: 1, invalidateOnRefresh: true },
      });

      tl.fromTo(
        slices,
        { scaleY: 0.1 },
        {
          scaleY: 1,
          ease: "sine.inOut", // soft start/end keeps neighbouring slices within a pixel or two of each other
          duration: 1 - lead,
          stagger: { each: lead / (SLICES - 1), from: "start" },
        },
        0,
      );
    }, seam);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={seamRef} className={styles.seam} aria-hidden="true">
      <div ref={stripRef} className={styles.strip}>
        {Array.from({ length: SLICES }, (_, i) => (
          <div
            key={i}
            className={styles.slice}
            style={{
              left: `${(i / SLICES) * 100}%`,
              width: `calc(${100 / SLICES}% + 1px)`,
              backgroundSize: `${SLICES * 100}% 100%`,
              backgroundPosition: `${(i / (SLICES - 1)) * 100}% 0`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
