"use client";

import { useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import type { Sponsor, SponsorTier } from "@/data/sponsors";
import SponsorMotif from "./SponsorMotif";
import { trackEvent } from "@/lib/analytics";
import styles from "./SponsorWall.module.css";

export interface WallEntry {
  key: string;
  sponsor: Sponsor;
  tier: SponsorTier;
}

/** Short mark for a brand: the first letter of up to two words, e.g. "Google Cloud" -> "GC". */
function monogram(name: string) {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

/**
 * Every sponsor as a postcard in a horizontal carousel. Each card has a scene for its tier, a stamp that
 * holds the logo, and a postmark. Arrows and the scroll bar move along the row; drag or swipe works too.
 */
export default function SponsorWall({ entries, reduce }: { entries: WallEntry[]; reduce: boolean | null }) {
  const track = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  }

  function step(dir: 1 | -1) {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className={styles.carousel}>
      <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous sponsors">
        ‹
      </button>

      <motion.ul
        ref={track}
        className={styles.track}
        onScroll={onScroll}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
        transition={{ staggerChildren: reduce ? 0 : 0.06 }}
      >
        {entries.map(({ key, sponsor, tier }, i) => (
          <motion.li
            key={key}
            className={styles.card}
            data-tier={tier.id}
            style={{ "--rot": i % 2 === 1 ? "1.4deg" : "-1.2deg" } as CSSProperties}
            variants={
              reduce
                ? { hidden: { opacity: 0 }, shown: { opacity: 1 } }
                : {
                    hidden: { opacity: 0, y: 40, scale: 0.92 },
                    shown: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 100, damping: 14 } },
                  }
            }
          >
            {sponsor.href ? (
              <a
                href={sponsor.href}
                target="_blank"
                rel="noopener sponsored"
                className={styles.postcard}
                title={sponsor.name}
                aria-label={`${sponsor.name}, ${tier.label}`}
                onClick={() => {
                  trackEvent("sponsor_click", {
                    sponsor_name: sponsor.name,
                  });
                }}
              >
                <div className={styles.scene} aria-hidden="true">
                  <SponsorMotif motif={tier.motif} />
                </div>

                <span className={styles.postmark} aria-hidden="true">
                  <span>Damru</span>
                  <span>’26</span>
                </span>

                <div className={styles.stamp}>
                  <span className={styles.frame}>
                    {sponsor.logo ? (
                      <img loading="lazy" className={styles.logo} src={sponsor.logo} alt={sponsor.name} />
                    ) : (
                      <span className={styles.mark} aria-hidden="true">
                        {monogram(sponsor.name)}
                      </span>
                    )}
                  </span>
                </div>

                <span className={styles.tier}>{tier.label}</span>
              </a>
            ) : (
              <div className={styles.postcard} tabIndex={0} title={sponsor.name} aria-label={`${sponsor.name}, ${tier.label}`}>
                <div className={styles.scene} aria-hidden="true">
                  <SponsorMotif motif={tier.motif} />
                </div>

                <span className={styles.postmark} aria-hidden="true">
                  <span>Damru</span>
                  <span>’26</span>
                </span>

                <div className={styles.stamp}>
                  <span className={styles.frame}>
                    {sponsor.logo ? (
                      <img loading="lazy" className={styles.logo} src={sponsor.logo} alt={sponsor.name} />
                    ) : (
                      <span className={styles.mark} aria-hidden="true">
                        {monogram(sponsor.name)}
                      </span>
                    )}
                  </span>
                </div>

                <span className={styles.tier}>{tier.label}</span>
              </div>
            )}
          </motion.li>
        ))}
      </motion.ul>

      <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next sponsors">
        ›
      </button>

      <div className={styles.bar} aria-hidden="true">
        <span className={styles.thumb} style={{ "--p": progress } as CSSProperties} />
      </div>
    </div>
  );
}
