"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PostcardData } from "@/data/pastGallery";
import PostcardArt, { INK_COLOR } from "./PostcardArt";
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
      viewport={{ once: true, amount: 0.05, margin: "0px 0px 150% 0px" }} /* fires about 1.5 screens early, so the postcards are already in when you scroll to them */
      transition={{ duration: reduce ? 0.2 : 0.5, delay: index * 0.035, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.tilt} style={{ "--rot": card.rotate, "--ink": INK_COLOR[card.ink] } as CSSVars}>
        <PostcardArt card={card} />
      </div>
    </motion.li>
  );
}
