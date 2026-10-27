"use client";

import { motion } from "framer-motion";
import styles from "./PastGallery.module.css";

interface HangingTitleProps {
  text?: string;
}

/**
 * Past Gallery heading, set in the same Cinzel Decorative as "LET'S CONNECT" and "FIND US" in the footer:
 * the first word in cream, the second in gold.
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
      <span className={styles.galleryHeadingPast}>PAST</span>
      <span className={styles.galleryHeadingGallery}>GALLERY</span>
    </motion.div>
  );
}
