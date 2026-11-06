"use client";

import { useAfterFirstScreen } from "@/lib/use-after-first-screen";
import { useState, useEffect } from "react";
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
  const [frameLoaded, setFrameLoaded] = useState(false);
  const late = useAfterFirstScreen(); // not-eager cards hold their pictures back until the first screen is done
  const show = eager || late;
  const w = frame.window;
  const bleed = 1; // % the photo extends under the frame art so no hairline gap shows

  useEffect(() => {
    setSrc(card.photo?.src ?? FALLBACK_PHOTO);
  }, [card.photo?.src]);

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
          src={show ? src : undefined}
          alt={card.photo.alt}
          width={frame.width}
          height={frame.height}
          loading={show ? "eager" : "lazy"}
          fetchPriority={eager ? undefined : "low"}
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
      {/* the frame: AVIF where the browser takes it, the WebP otherwise (<picture> is display: contents, so the layout is the same) */}
      <picture className="contents">
        {/* phones get the 840px copies (AVIF, then WebP); everything else the full-size AVIF, then the WebP in the <img> */}
        {show && frame.smAvif && <source media="(max-width: 767px)" srcSet={frame.smAvif} type="image/avif" />}
        {show && frame.smWebp && <source media="(max-width: 767px)" srcSet={frame.smWebp} type="image/webp" />}
        {show && frame.avif && <source srcSet={frame.avif} type="image/avif" />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
        ref={(el) => {
          if (el && el.complete && el.naturalWidth > 0) setFrameLoaded(true);
        }}
        data-loaded={frameLoaded}
        onLoad={() => setFrameLoaded(true)}
        className={styles.frameImg}
        src={show ? frame.src : undefined}
        alt=""
        aria-hidden="true"
        width={frame.width}
        height={frame.height}
        loading={show ? "eager" : "lazy"}
          fetchPriority={eager ? undefined : "low"}
        decoding="async"
        draggable={false}
        />
      </picture>
    </div>
  );
}

export function PostcardLabel(_props: { card: PostcardData }) {
  return null;
}
