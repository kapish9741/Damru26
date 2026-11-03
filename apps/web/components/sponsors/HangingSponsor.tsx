"use client";

import type { CSSProperties } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import type { Sponsor } from "@/data/sponsors";
import styles from "./HangingSponsor.module.css";

/** String lengths (px) cycle so neighbouring cards hang at uneven heights, like the past gallery. */
const STRING_LENGTHS = [14, 30, 8, 24, 38, 18, 28, 20];

/** Sample photos for the cards, reused in turn when there are more sponsors than photos. */
const PHOTOS = [
  "/pastgallery/photos/stage-amber.jpg",
  "/pastgallery/photos/stage-blue.jpg",
  "/pastgallery/photos/stage-magenta.jpg",
  "/pastgallery/photos/stage-portrait.jpg",
  "/pastgallery/photos/stage-wide.jpg",
  "/pastgallery/photos/dancer.jpg",
  "/pastgallery/photos/dhol.jpg",
  "/pastgallery/photos/fireworks.jpg",
  "/pastgallery/photos/lanterns.jpg",
  "/pastgallery/photos/crowd-phones.jpg",
  "/pastgallery/photos/ref-2021.jpg",
  "/pastgallery/photos/ref-2022.jpg",
  "/pastgallery/photos/ref-2023.jpg",
  "/pastgallery/photos/ref-2024.jpg",
  "/pastgallery/photos/ref-2025.jpg",
];

/**
 * One sponsor as a photo card on a string. Its pendulum sways on its own, and drag swings it
 * further: the card's tilt follows how far it has been pulled, then springs back to rest on release.
 */
export default function HangingSponsor({
  sponsor,
  index,
  reduce,
}: {
  sponsor: Sponsor;
  index: number;
  reduce: boolean | null;
}) {
  const x = useMotionValue(0);
  const tilt = useTransform(x, [-160, 160], [-16, 16]);
  const len = STRING_LENGTHS[index % STRING_LENGTHS.length];
  const sway = 1.2 + (index % 3) * 0.5;
  const period = 4.2 + (index % 4) * 0.8;

  return (
    <motion.div
      className={styles.hang}
      style={{ "--len": `${len}px`, transformOrigin: "50% 0" } as CSSProperties}
      animate={reduce ? undefined : { rotate: [-sway, sway, -sway] }}
      transition={{ duration: period, repeat: Infinity, ease: "easeInOut" }}
    >
      <i className={styles.string} aria-hidden="true" />
      <motion.article
        className={styles.card}
        drag={reduce ? false : "x"}
        dragConstraints={{ left: -160, right: 160 }}
        dragElastic={0.25}
        dragSnapToOrigin
        style={{ x: reduce ? 0 : (x as MotionValue<number>), rotate: reduce ? 0 : tilt, transformOrigin: "50% 0" }}
      >
        <div className={styles.art}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" src={PHOTOS[index % PHOTOS.length]} alt="" className={styles.photo} draggable={false} />
        </div>
        <div className={styles.caption}>
          {sponsor.logo ? (
            <img loading="lazy" src={sponsor.logo} alt={sponsor.name} className={styles.logo} />
          ) : sponsor.href ? (
            <a href={sponsor.href} className={styles.name} target="_blank" rel="noopener noreferrer">
              {sponsor.name}
            </a>
          ) : (
            <span className={styles.name}>{sponsor.name}</span>
          )}
        </div>
      </motion.article>
    </motion.div>
  );
}
