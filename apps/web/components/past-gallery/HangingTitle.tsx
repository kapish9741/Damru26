"use client";

import { motion } from "framer-motion";
import styles from "./PastGallery.module.css";

interface HangingTitleProps {
  text?: string;
}

/**
 * Past Gallery heading displaying the authentic 3D yellow logo assets:
 * "पास्ट" (/pastglory/past.png) and "Gallery" (/pastglory/Gallery.png)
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
        src="/pastglory/past.png"
        alt="Past"
        className={styles.galleryHeadingPast}
        width={1700}
        height={1200}
        loading="eager"
      />
      <img
        src="/pastglory/Gallery.png"
        alt="Gallery"
        className={styles.galleryHeadingGallery}
        width={2726}
        height={1814}
        loading="eager"
      />
    </motion.div>
  );
}
