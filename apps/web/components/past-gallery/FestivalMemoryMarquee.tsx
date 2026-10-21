"use client";

import { useEffect, useRef } from "react";
import styles from "./FestivalMemoryMarquee.module.css";
import type { CSSVars } from "./cssVars";

/**
 * Stage size = the supplied artwork (potladies2.png, 2170 x 725). Everything is placed on this grid and the whole stage is
 * scaled to the section width, so the women, the ribbons and the photo path stay registered at every size.
 */
const DESIGN_W = 2170;
const DESIGN_H = 725;
const NARROW_BELOW = 700;
const NARROW_SPAN = 900;
const NARROW_START = 380;

/** Photo size in design px, and the time one photo takes to travel the whole ribbon (seconds). */
/* Tiles sit edge to edge (no gaps) in a strip taller than the ribbon gap, so the mask alone sets the visible shape. */
const TILE_W = 420;
const STRIP_H = 330;
const STRIP_TOP = 228;
const TRAVEL_SECONDS = 60;

/** Photographs, all real festival images from public/festimages. Each is shown once per pass. */
const PHOTOS = [
  { src: "/festimages/Pasted 21-10-2026 at 10.19.06.png", alt: "Festival crowd cheering with raised hands" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.14.png", alt: "Dancers in orange costumes on a lit stage" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.23.png", alt: "Crowd dancing under purple stage lights" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.40.png", alt: "Audience in a blue-lit concert hall" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.49.png", alt: "Silhouetted crowd with hands raised before a bright stage" },
  { src: "/festimages/Pasted 21-10-2026 at 10.19.59.png", alt: "Stage performers under red and pink lights" },
];


/**
 * FestivalMemoryMarquee
 *
 * Fixed artwork: the women, the pot and the two ribbons. Moving layer: rigid photographs that travel left to right along
 * the centre of the gap between the ribbons, clipped to that gap. Each photo runs the same path, staggered by 1/n of the
 * cycle, so the flow is continuous and no sequence is duplicated. Photos start and finish outside the visible gap, so
 * nothing pops in or out.
 */
export default function FestivalMemoryMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const w = entry.contentRect.width;
      const narrow = w < NARROW_BELOW;
      const scale = narrow ? w / NARROW_SPAN : w / DESIGN_W;
      el.style.setProperty("--s", String(scale));
      el.style.setProperty("--ox", `${narrow ? -NARROW_START * scale : 0}px`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);


  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      aria-label="Photographic highlights from past Damru editions"
      style={{ "--design-h": DESIGN_H } as CSSVars}
    >
      <div className={styles.stage}>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.bg} src="/marqueenew/background.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />

        <div className={styles.corridor}>
          <div className={styles.track} style={{ "--loop": `${PHOTOS.length * TILE_W}px`, "--dur": `${TRAVEL_SECONDS}s` } as CSSVars}>
            {[0, 1].map((copy) =>
              PHOTOS.map((photo, i) => (
                <div key={`${copy}-${i}`} className={styles.tile} aria-hidden={copy === 1 || undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.photo} src={photo.src} alt={copy === 0 ? photo.alt : ""} loading="eager" decoding="async" draggable={false} />
                </div>
              )),
            )}
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.art} src="/marqueenew/potladies3-clean.webp" alt="" aria-hidden="true" width={DESIGN_W} height={DESIGN_H} decoding="async" draggable={false} />
      </div>
    </div>
  );
}
