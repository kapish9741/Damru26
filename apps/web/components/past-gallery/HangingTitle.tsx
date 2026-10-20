"use client";

import { motion, useReducedMotion } from "framer-motion";
import styles from "./PastGallery.module.css";
import type { CSSVars } from "./cssVars";

/** Per-letter resting tilt (deg) and drop (canvas units): each letter dangles at its own slightly uneven length. */
const TILT = [-2.5, 1.5, -1, 2, -1.8, 1.2, -2, 1, -1.5, 2.2, -1, 1.6];
const DROP = [0, 4, -3, 5, 1, -4, 3, -1, 5, -3, 2, 0];

/**
 * "Past Gallery" as a marionette sign: every letter hangs from its own thin string that rises off the
 * top of the section, lowers in on load, then sways like a puppet on a stage. Display type is Rye in
 * the gold + hard pink shadow of the reference, roughed up with an SVG speckle filter.
 */
export default function HangingTitle({ text }: { text: string }) {
  const reduce = useReducedMotion();
  let n = 0;

  return (
    <motion.h2
      className={styles.title}
      aria-label={text}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      transition={{ staggerChildren: reduce ? 0 : 0.06 }}
    >
      <svg className={styles.filterDefs} width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="pgDistress" x="-20%" y="-15%" width="140%" height="145%">
          <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 9 -6.15" result="specks" />
          <feComposite in="SourceGraphic" in2="specks" operator="out" />
        </filter>
      </svg>

      {text.split(" ").map((word, w) => (
        <span key={w} className={styles.word} aria-hidden="true">
          {[...word].map((ch, c) => {
            const i = n++;
            return (
              <motion.span
                key={c}
                className={styles.hl}
                data-cap={c === 0 || undefined}
                style={
                  {
                    "--t": `${TILT[i % TILT.length]}deg`,
                    "--a": `${1.1 + (i % 4) * 0.35}deg`,
                    "--dy": DROP[i % DROP.length],
                    "--sd": `${(i % 5) * -0.9}s`,
                    "--sp": `${5.6 + (i % 4) * 0.55}s`,
                  } as CSSVars
                }
                variants={
                  reduce
                    ? { hidden: { opacity: 0 }, shown: { opacity: 1 } }
                    : {
                        hidden: { opacity: 0, y: -120 },
                        shown: {
                          opacity: 1,
                          y: 0,
                          transition: { type: "spring", stiffness: 70, damping: 7, mass: 1.1 },
                        },
                      }
                }
              >
                <i className={styles.hlString} />
                <span className={styles.hlGlyph}>{ch}</span>
              </motion.span>
            );
          })}
        </span>
      ))}
    </motion.h2>
  );
}
