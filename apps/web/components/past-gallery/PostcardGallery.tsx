"use client";

import { r2 } from "@/lib/r2";
import { useEffect, useRef, useState } from "react";
import { decodeImage } from "@/lib/decode-image";
import { GALLERY_COPY, POSTCARDS, SPARKLES } from "@/data/pastGallery";
import Postcard from "./Postcard";
import HangingTitle from "./HangingTitle";
import FestivalMemoryMarquee from "./FestivalMemoryMarquee";
import Sparkle from "./Sparkle";
import GloryDoor from "./GloryDoor";
import PotStats from "./PotStats";
import styles from "./PastGallery.module.css";
import type { CSSVars } from "./cssVars";

/** One-viewport scrapbook of past editions; a swipeable carousel on narrow screens. */
export default function PostcardGallery() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  // the sunset sky is decoded on mount (well before the gallery scrolls in) and fades in once ready
  const [artReady, setArtReady] = useState(false);
  useEffect(() => {
    let live = true;
    void decodeImage(r2("/assets/image copy 4.webp")).then(() => live && setArtReady(true));
    return () => {
      live = false;
    };
  }, []);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.children[0] as HTMLElement | undefined;
    if (!first) return;
    const step =
      first.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0");
    setActive(
      Math.min(
        POSTCARDS.length - 1,
        Math.max(0, Math.round(track.scrollLeft / step)),
      ),
    );
  };

  const goTo = (i: number) => {
    const track = trackRef.current;
    const el = track?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };

  return (
    <div className={styles.board}>
      <div className={styles.art} data-ready={artReady ? "" : undefined} aria-hidden="true" style={{ "--art-img": `url("${r2("/assets/image copy 4.webp")}")` } as CSSVars} />
      <section
        id="gallery"
        className={styles.section}
        aria-label="Postcards from past Damru editions"
      >
        <div className={styles.canvas}>
          {SPARKLES.map((s, i) => (
            <Sparkle
              key={i}
              style={
                {
                  "--sx": `${s.x}%`,
                  "--sy": `${s.y}%`,
                  "--ss": s.s,
                  "--td": `${3.3 + (i % 4) * 0.4}s`,
                  "--tl": `${(i % 5) * 0.4}s`,
                } as CSSVars
              }
            />
          ))}

          <HangingTitle text={GALLERY_COPY.title} />

          <ul className={styles.cards} ref={trackRef} onScroll={onScroll}>
            {POSTCARDS.map((card, i) => (
              <Postcard key={card.id} card={card} index={i} />
            ))}
          </ul>

          <div
            className={styles.dots}
            role="group"
            aria-label="Choose a postcard"
          >
            {POSTCARDS.map((card, i) => (
              <button
                key={card.id}
                type="button"
                className={styles.dot}
                data-active={i === active}
                aria-label={`Show postcard ${i + 1} of ${POSTCARDS.length}`}
                aria-current={i === active}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      </section>
      <FestivalMemoryMarquee />
      <PotStats />
      <div className={styles.pastGlorySection} aria-label="Past Glory editions">
        <GloryDoor year={2025} />
        <GloryDoor year={2024} />
      </div>
    </div>
  );
}
