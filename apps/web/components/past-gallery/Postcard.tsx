"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PostcardData } from "@/data/pastGallery";
import PostcardArt, { INK_COLOR, PostcardLabel } from "./PostcardArt";
import styles from "./PastGallery.module.css";
import type { CSSVars } from "./cssVars";
import { boxVars } from "./layoutVars";

export default function Postcard({ card, index }: { card: PostcardData; index: number }) {
  const reduce = useReducedMotion();

  return (
    <motion.li
      className={styles.pc}
      style={{ ...boxVars(card.layout), "--z": card.z } as CSSVars}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 56, scale: 0.93 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduce ? 0.3 : 0.85, delay: 0.1 + index * 0.09, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.tilt} style={{ "--rot": card.rotate, "--ink": INK_COLOR[card.ink] } as CSSVars}>
        <PostcardArt card={card} />
        <PostcardLabel card={card} />
      </div>
    </motion.li>
  );
}
