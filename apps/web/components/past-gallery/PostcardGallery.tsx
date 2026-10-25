"use client";

import { useRef, useState } from "react";
import { GALLERY_COPY, POSTCARDS, SPARKLES } from "@/data/pastGallery";
import Postcard from "./Postcard";
import HangingTitle from "./HangingTitle";
import FestivalMemoryMarquee from "./FestivalMemoryMarquee";
import Sparkle from "./Sparkle";
import styles from "./PastGallery.module.css";
import type { CSSVars } from "./cssVars";

const FEST_IMAGES_2024 = [
  "/festimages/Pasted 21-10-2026 at 10.19.40.png",
  "/festimages/Pasted 21-10-2026 at 10.19.06.png",
  "/festimages/Pasted 21-10-2026 at 10.19.49.png",
  "/festimages/Pasted 21-10-2026 at 10.19.23.png",
  "/festimages/Pasted 21-10-2026 at 10.19.14.png",
  "/festimages/Pasted 21-10-2026 at 10.19.59.png",
];

const FEST_IMAGES_2025 = [
  "/festimages/Pasted 21-10-2026 at 10.19.14.png",
  "/festimages/Pasted 21-10-2026 at 10.19.59.png",
  "/festimages/Pasted 21-10-2026 at 10.19.23.png",
  "/festimages/Pasted 21-10-2026 at 10.19.40.png",
  "/festimages/Pasted 21-10-2026 at 10.19.06.png",
  "/festimages/Pasted 21-10-2026 at 10.19.49.png",
];

const MARQUEE_ITEMS_2024 = [...FEST_IMAGES_2024, ...FEST_IMAGES_2024];
const MARQUEE_ITEMS_2025 = [...FEST_IMAGES_2025, ...FEST_IMAGES_2025];

/** One-viewport scrapbook of past editions; a swipeable carousel on narrow screens. */
export default function PostcardGallery() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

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
      <section
        id="gallery"
        className={styles.section}
        aria-label="Postcards from past Damru editions"
      >
        {/* Display face for the title (React hoists this into <head>; falls back to Yatra One). */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Rye&display=swap"
          precedence="default"
        />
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
      <div className={styles.pastGlorySection} aria-label="Past Glory editions">
        <div className={styles.pastHeadingWrapper}>
          <img
            src="/pastglory/past.svg"
            alt="Past"
            className={styles.headingImage}
            width={485}
            height={178}
            loading="lazy"
          />
        </div>
        <div className={styles.frameContainer2024}>
          <div className={styles.frameMask2024}>
            <div className={styles.photoWindow2024}>
              <div className={styles.marqueeTrackRight}>
                {MARQUEE_ITEMS_2024.map((src, idx) => (
                  <div key={idx} className={styles.marqueeItem2024}>
                    <img
                      src={src}
                      alt="The Damru Fest 2024 celebration moment"
                      className={styles.marqueePhoto}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <img
            src="/pastglory/pastgloryframefinal.svg"
            alt="The Damru Fest 2024 frame"
            className={styles.gloryFrame}
            width={2007}
            height={783}
            loading="lazy"
          />
          <div className={styles.logoContainer2024}>
            <img
              src="/pastglory/ThedamruFest2024logo.svg"
              alt="The Damru Fest 2024"
              className={styles.chamberLogo}
              loading="lazy"
            />
          </div>
        </div>
        <div className={styles.frameContainer2025}>
          <div className={styles.frameMask2025}>
            <div className={styles.photoWindow2025}>
              <div className={styles.marqueeTrackLeft}>
                {MARQUEE_ITEMS_2025.map((src, idx) => (
                  <div key={idx} className={styles.marqueeItem2025}>
                    <img
                      src={src}
                      alt="The Damru Fest 2025 celebration moment"
                      className={styles.marqueePhoto}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <img
            src="/pastglory/pastgloryframefinal2.svg"
            alt="The Damru Fest 2025 frame"
            className={styles.gloryFrame}
            width={2007}
            height={783}
            loading="lazy"
          />
          <div className={styles.logoContainer2025}>
            <img
              src="/pastglory/TheDamruFest2025logo.svg"
              alt="The Damru Fest 2025"
              className={styles.chamberLogo}
              loading="lazy"
            />
          </div>
        </div>
        <div className={styles.gloriesHeadingWrapper}>
          <img
            src="/pastglory/glories.svg"
            alt="Glories"
            className={styles.headingImage}
            width={641}
            height={221}
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
