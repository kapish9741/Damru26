"use client";

import { r2 } from "@/lib/r2";
import { useAfterFirstScreen } from "@/lib/use-after-first-screen";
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
  const late = useAfterFirstScreen();
  return (
    <motion.h2
      className={styles.galleryHeadingWrapper}
      initial={{ opacity: 0, y: -16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      viewport={{ once: true, amount: 0, margin: "0px 0px 150% 0px" }} /* settles about 1.5 screens before it is reached */
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="sr-only">{text}</span>
      <img
        src={r2("/pastglory/past.png")}
        alt=""
        aria-hidden="true"
        className={styles.galleryHeadingPast}
        width={1585}
        height={933}
        loading={late ? "eager" : "lazy"}
      />
      <img
        src={r2("/pastglory/Gallery.webp")}
        alt=""
        aria-hidden="true"
        className={styles.galleryHeadingGallery}
        width={2726}
        height={1814}
        loading={late ? "eager" : "lazy"}
      />
    </motion.h2>
  );
}
