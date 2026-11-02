"use client";

import { cld } from "@/lib/cloudinary";
import { motion } from "framer-motion";
import styles from "./PastGallery.module.css";

interface HangingTitleProps {
  text?: string;
}

/**
 * Past Gallery heading, built from the 3D yellow lettering in /public/pastglory:
 * "पास्ट" (past.png) and "Gallery" (Gallery.webp).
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
        src={cld("/pastglory/past.png")}
        alt="Past"
        className={styles.galleryHeadingPast}
        width={1585}
        height={933}
        loading="lazy"
      />
      <img
        src={cld("/pastglory/Gallery.webp")}
        alt="Gallery"
        className={styles.galleryHeadingGallery}
        width={2726}
        height={1814}
        loading="lazy"
      />
    </motion.div>
  );
}
