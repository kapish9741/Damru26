"use client";

import { useState } from "react";
import { FALLBACK_PHOTO, FRAMES, type Ink, type PostcardData } from "@/data/pastGallery";
import styles from "./PastGallery.module.css";
import type { CSSVars } from "./cssVars";

export const INK_COLOR: Record<Ink, string> = {
  pink: "#c4143f",
  blue: "#1759a8",
  amber: "#b5500c",
};

export function frameAspect(card: PostcardData) {
  const f = FRAMES[card.frame];
  return f.width / f.height;
}

/** Photo (middle layer, clipped to the frame's opening) under the transparent frame PNG (top layer). */
export default function PostcardArt({ card, eager = false }: { card: PostcardData; eager?: boolean }) {
  const frame = FRAMES[card.frame];
  const [src, setSrc] = useState(card.photo?.src ?? FALLBACK_PHOTO);
  const [loaded, setLoaded] = useState(false);
  const w = frame.window;
  const bleed = 1; // % the photo extends under the frame art so no hairline gap shows

  const style: CSSVars = {
    "--ar": frame.width / frame.height,
    "--mask": `url(${frame.mask})`,
  };

  return (
    <div className={styles.frameBox} style={style}>
      {card.photo && (
      <div className={styles.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={(el) => {
            if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
          }}
          className={styles.photoImg}
          data-loaded={loaded}
          src={src}
          alt={card.photo.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setSrc((prev) => (prev === FALLBACK_PHOTO ? prev : FALLBACK_PHOTO));
          }}
          style={{
            left: `${w.left - bleed}%`,
            top: `${w.top - bleed}%`,
            width: `${w.width + bleed * 2}%`,
            height: `${w.height + bleed * 2}%`,
            objectPosition: card.photo.position ?? "50% 50%",
          }}
        />
      </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={styles.frameImg}
        src={frame.src}
        alt=""
        aria-hidden="true"
        width={frame.width}
        height={frame.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </div>
  );
}

export function PostcardLabel({ card }: { card: PostcardData }) {
  if (!card.year) return null;
  return (
    <span className={styles.label} data-at={card.labelAt ?? "left"} aria-hidden="true">
      <span className={styles.labelYear}>{card.year}</span>
      <span className={styles.labelTag}>{card.tagline}</span>
    </span>
  );
}
