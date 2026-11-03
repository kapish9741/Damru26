"use client";

import { r2 } from "@/lib/r2";
import { useEffect } from "react";
import { gsap } from "gsap";
import { GLORY_FLOOD_ID } from "@/lib/glory-entry";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";

/** The glories page: for now just the backdrop. The timeline (GloryPage.module.css and data/pastGlory.ts) is parked. */
export default function GloryPage({ year }: { year: 2024 | 2025 }) {
  // the glow the door left on <body> stays up across the route change; fade it out to reveal the page
  useEffect(() => {
    window.scrollTo(0, 0);
    setSmoothScrollPaused(false);
    const flood = document.getElementById(GLORY_FLOOD_ID);
    if (!flood) return;
    const tween = gsap.to(flood, {
      opacity: 0,
      duration: 1,
      ease: "power2.out",
      onComplete: () => flood.remove(),
    });
    return () => {
      tween.kill();
      flood.remove();
    };
  }, []);

  return (
    <main aria-label={`Past Glory, Damru ${year}`} className="relative h-screen w-full overflow-hidden bg-[#f8c4a2]">
      <h1 className="sr-only">Past Glory – Damru &apos;{year === 2025 ? "25" : "24"} Cultural Festival Editions</h1>
      {/* the backdrop fills the screen like "cover", anchored just past the bottom edge (so no line of page colour can
          show under the hills); its sun is dimmed by a sky-coloured wash laid on the artwork itself (same box, so it
          always lands on the sun) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -bottom-[3px] left-1/2 -translate-x-1/2"
          style={{ width: "max(100vw, calc((100svh + 4px) * 1.7778))", aspectRatio: "1082 / 609", containerType: "inline-size" }}
        >
          <img
            src={r2("/pastgallery/doorpage/pastgloryinsidedoorbg.svg")}
            alt=""
            className="absolute inset-0 h-full w-full select-none"
            draggable={false}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle 9cqw at 50.7% 6.6%, rgba(247,172,138,0.62) 0, rgba(247,172,138,0.62) 1.8cqw, rgba(247,172,138,0.5) 4.5cqw, rgba(247,172,138,0) 9cqw)",
            }}
          />
        </div>
      </div>
    </main>
  );
}
