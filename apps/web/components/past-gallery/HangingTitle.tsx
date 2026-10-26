"use client";

import { motion } from "framer-motion";
import styles from "./PastGallery.module.css";

interface HangingTitleProps {
  text?: string;
}

/**
 * Past Gallery heading displaying the authentic 3D yellow logo assets:
 * "पास्ट" (/pastgallery/past1.svg) and "Gallery" (/pastgallery/gallery1.svg)
 * Seamlessly styled to match the royal theme and Past Glory section aesthetics.
 */
export default function HangingTitle({ text = "Past Gallery" }: HangingTitleProps) {
  return (
    <motion.div
      className={styles.galleryHeadingWrapper}
      role="heading"
      aria-level={2}
      aria-label={text}
      initial={{ opacity: 0, y: -16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <img
        src="/pastgallery/past1.svg"
        alt="Past"
        className={styles.galleryHeadingPast}
        width={978}
        height={326}
        loading="eager"
      />
      <img
        src="/pastgallery/gallery3.svg"
        alt="Gallery"
        className={styles.galleryHeadingGallery}
        width={978}
        height={326}
        loading="eager"
      />
    </motion.div>
  );
}
