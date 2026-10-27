"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { GLORY_FLOOD_ID } from "@/lib/glory-entry";
import GloryCorridor from "./GloryCorridor";
import styles from "./PastGallery.module.css";

/**
 * One edition's door. Knocking on it plays the knock, shudders the door, swings both leaves open onto a
 * dark doorway, walks the camera in until the dark fills the screen, and opens onto the corridor, which fades in out of it.
 */
export default function GloryDoor({ year }: { year: 2024 | 2025 }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fullRef = useRef<HTMLImageElement>(null);
  const leftRef = useRef<HTMLImageElement>(null);
  const rightRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [inside, setInside] = useState(false);

  // once the corridor is up, the door quietly closes again behind it, ready for the way back
  const resetDoor = () => {
    const parts = [buttonRef.current, fullRef.current, leftRef.current, rightRef.current, glowRef.current];
    gsap.set(parts.filter(Boolean), { clearProps: "all" });
  };

  const leaveCorridor = () => {
    setInside(false);
    setBusy(false);
    setSmoothScrollPaused(false);
  };

  const enter = () => {
    const button = buttonRef.current;
    const full = fullRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    const glow = glowRef.current;
    if (busy || !button || !full || !left || !right || !glow) return;
    setBusy(true);

    const go = () => {
      setInside(true);
      window.setTimeout(() => {
        document.getElementById(GLORY_FLOOD_ID)?.remove();
        resetDoor();
      }, 650);
    };

    setSmoothScrollPaused(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      go();
      return;
    }

    new Audio("/assets/door_knock.wav").play().catch(() => {});

    // the flood: the corridor's deep plum, settling over the screen as the camera passes through the dark doorway
    const flood = document.createElement("div");
    flood.id = GLORY_FLOOD_ID;
    flood.setAttribute("aria-hidden", "true");
    Object.assign(flood.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      pointerEvents: "none",
      background: "#0d0208",
      opacity: "0",
    });
    document.body.appendChild(flood);

    // the frame (the full image) stays; the two clipped panels on top of it are what swing open
    gsap.set([left, right], { visibility: "visible", filter: "brightness(1)" });
    gsap.set(button, { transformOrigin: "50% 54%" });

    const tl = gsap.timeline({ onComplete: go });
    // three knocks: the whole door shudders
    [0, 0.2, 0.38].forEach((at) => {
      tl.to(button, { x: 3, rotate: 0.2, duration: 0.04, ease: "power2.out" }, at)
        .to(button, { x: -1.5, rotate: -0.1, duration: 0.07, ease: "sine.inOut" }, at + 0.04)
        .to(button, { x: 0, rotate: 0, duration: 0.08, ease: "sine.out" }, at + 0.11);
    });
    // the latch gives: both leaves creak ajar, then swing wide onto the dark, dimming as they turn from the light
    tl.set(glow, { opacity: 1 }, 0.6)
      .to(left, { rotateY: -7, duration: 0.2, ease: "power1.out" }, 0.62)
      .to(right, { rotateY: 7, duration: 0.2, ease: "power1.out" }, 0.62)
      .to(left, { rotateY: -84, filter: "brightness(0.55)", duration: 1, ease: "power3.inOut" }, 0.86)
      .to(right, { rotateY: 84, filter: "brightness(0.55)", duration: 1, ease: "power3.inOut" }, 0.86)
      // the camera walks in through the doorway, and the dark inside takes the whole screen
      .to(button, { scale: 5, duration: 1.05, ease: "power2.in" }, 1.4)
      .to(flood, { opacity: 1, duration: 0.7, ease: "power1.in" }, 1.75);
  };

  return (
    <div className={styles.doorSlot}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.doorButton}
        onClick={enter}
        disabled={busy}
        aria-label={`Knock on the door to enter Damru ${year}`}
      >
        <div ref={glowRef} className={styles.doorGlow} />
        <img
          ref={fullRef}
          src="/assets/contact_us_door.webp"
          alt=""
          className={styles.doorFull}
          width={1164}
          height={1351}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
        <img
          ref={leftRef}
          src="/assets/contact_us_door_left.webp"
          alt=""
          className={`${styles.doorLeaf} ${styles.doorLeafLeft}`}
          width={582}
          height={1351}
          draggable={false}
        />
        <img
          ref={rightRef}
          src="/assets/contact_us_door_right.webp"
          alt=""
          className={`${styles.doorLeaf} ${styles.doorLeafRight}`}
          width={582}
          height={1351}
          draggable={false}
        />
      </button>
      {inside && <GloryCorridor onClose={leaveCorridor} />}
    </div>
  );
}
