"use client";

import { cld } from "@/lib/cloudinary";
import { useRef, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  DUST_PUFFS,
  SAND_STREAMS,
  SAND_GRAINS,
  SPONSOR_COPY,
  SPONSOR_TIERS,
  WIND_STREAKS,
  type Sponsor,
  type SponsorTier,
} from "@/data/sponsors";
import Bunting from "./Bunting";
import styles from "./SponsorsSection.module.css";

interface Entry {
  key: string;
  sponsor: Sponsor;
  tier: SponsorTier;
}

const ENTRIES: Entry[] = SPONSOR_TIERS.flatMap((tier) =>
  tier.sponsors.map((sponsor, i) => ({ key: `${tier.id}-${i}`, sponsor, tier })),
);

/**
 * Sponsors section of the page. The scene is /assets/sponsors_new_bg.png, used unchanged as the
 * backdrop: only the dunes and the air move. Sponsors sit in a grid of logo boxes.
 */
export default function SponsorsSection() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // The content starts a little lower and keeps sliding down as the section scrolls through the viewport.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, 140]);

  return (
    <section ref={ref} id="sponsors" className={styles.section} aria-labelledby="sponsors-title" style={{ "--scene": `url("${cld("/assets/sponsors_new_bg.webp")}")` } as CSSProperties}>
      {/* Static scene: sky and castle stay exactly as drawn */}
      <div className={styles.scene} aria-hidden="true" />

      {/* Moving dunes: the same art, clipped to the dune band */}
      <div className={styles.dunes} aria-hidden="true">
        <div className={styles.sand} />
      </div>

      {/* Air: sand grains, dust and wind streaks */}
      <div className={styles.air} aria-hidden="true">
        {WIND_STREAKS.map((s, i) => (
          <span
            key={`streak-${i}`}
            className={styles.streak}
            style={
              {
                "--top": `${s.top}%`,
                "--width": `${s.width}px`,
                "--dur": `${s.dur}s`,
                "--delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {DUST_PUFFS.map((p, i) => (
          <span
            key={`puff-${i}`}
            className={styles.puff}
            style={
              {
                "--top": `${p.top}%`,
                "--size": `${p.size}px`,
                "--dur": `${p.dur}s`,
                "--delay": `${p.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {SAND_STREAMS.map((s, i) => (
          <span
            key={`sand-${i}`}
            className={styles.stream}
            style={
              {
                "--top": `${s.top}%`,
                "--w": `${s.w}px`,
                "--h": `${s.h}px`,
                "--dur": `${s.dur}s`,
                "--delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {SAND_GRAINS.map((g, i) => (
          <span
            key={`grain-${i}`}
            className={styles.grain}
            style={
              {
                "--top": `${g.top}%`,
                "--size": `${g.size}px`,
                "--dur": `${g.dur}s`,
                "--delay": `${g.delay}s`,
                "--rise": `${g.rise}px`,
                "--tone": g.tone,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <motion.div className={styles.content} style={{ y: reduce ? 0 : drift }}>
        <h2 id="sponsors-title" className={styles.title}>
          <span className="sr-only">{SPONSOR_COPY.title}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            loading="lazy"
            src={cld("/assets/past_sponsors_heading.webp")}
            alt=""
            aria-hidden="true"
            width={1600}
            height={478}
            decoding="async"
            draggable={false}
            className={styles.titleImg}
          />
        </h2>

        <svg className={styles.defs} aria-hidden="true" focusable="false">
          <defs>
            {/* wobbles the edge of each sticker, so it looks hand-cut */}
            <filter id="sticker-wobble" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <motion.ul
          className={styles.grid}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ staggerChildren: reduce ? 0 : 0.05 }}
        >
          {ENTRIES.map(({ key, sponsor }, i) => (
            <motion.li
              key={key}
              variants={
                reduce
                  ? { hidden: { opacity: 0 }, shown: { opacity: 1 } }
                  : {
                      hidden: { opacity: 0, y: 24 },
                      shown: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 16 } },
                    }
              }
            >
              {/* each sticker bobs on its own rhythm, so the grid never moves in step */}
              <div
                className={styles.logoBox}
                style={{ "--delay": `${-((i * 0.9) % 5)}s`, "--dur": `${4.6 + (i % 4) * 0.5}s` } as CSSProperties}
              >
                <span className={styles.logoFrame}>
                  {sponsor.logo ? (
                    <img
                      loading="lazy"
                      className={styles.logo}
                      src={sponsor.logo}
                      alt={sponsor.name}
                      title={sponsor.name}
                      style={{ "--scale": sponsor.scale ?? 1 } as CSSProperties}
                    />
                  ) : (
                    <span className={styles.logoName}>{sponsor.name}</span>
                  )}
                </span>
              </div>
            </motion.li>
          ))}
        </motion.ul>

        {/* phones: the same stickers as three rows drifting past, alternating direction (each row holds two copies, so
            its loop has no seam) */}
        <div className={styles.marquees}>
          {[0, 1, 2].map((row) => {
            // each row starts a third further round the list, so the rows never show the same logos together
            const from = Math.floor((ENTRIES.length * row) / 3);
            const order = [...ENTRIES.slice(from), ...ENTRIES.slice(0, from)];
            return (
              <div key={row} className={styles.marquee} aria-hidden={row > 0 ? true : undefined}>
                <div className={`${styles.marqueeTrack} ${row === 1 ? styles.marqueeReverse : ""} ${row === 2 ? styles.marqueeSlow : ""}`}>
                  {[0, 1].flatMap((copy) =>
                    order.map(({ key, sponsor }, i) => (
                      <div
                        key={`${copy}-${key}`}
                        className={styles.marqueeItem}
                        aria-hidden={copy === 1 ? true : undefined}
                      >
                        <div
                          className={styles.logoBox}
                          style={{ "--delay": `${-((i * 0.9) % 5)}s`, "--dur": `${4.6 + (i % 4) * 0.5}s` } as CSSProperties}
                        >
                          <span className={styles.logoFrame}>
                            {sponsor.logo ? (
                              <img
                                loading="lazy"
                                className={styles.logo}
                                src={sponsor.logo}
                                alt={copy === 1 || row > 0 ? "" : sponsor.name}
                                style={{ "--scale": sponsor.scale ?? 1 } as CSSProperties}
                              />
                            ) : (
                              <span className={styles.logoName}>{sponsor.name}</span>
                            )}
                          </span>
                        </div>
                      </div>
                    )),
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      <Bunting />
    </section>
  );
}
