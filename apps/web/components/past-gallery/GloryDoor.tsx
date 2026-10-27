"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { GLORY_FLOOD_ID } from "@/lib/glory-entry";
import styles from "./PastGallery.module.css";

/**
 * One edition's door. Knocking on it plays the knock, shudders the door, swings both leaves open onto a warm
 * glow that floods the screen, and then carries the glow into the /past-glory page, which fades out of it.
 */
export default function GloryDoor({ year }: { year: 2024 | 2025 }) {
  const router = useRouter();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fullRef = useRef<HTMLImageElement>(null);
  const leftRef = useRef<HTMLImageElement>(null);
  const rightRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  const enter = () => {
    const button = buttonRef.current;
    const full = fullRef.current;
    const left = leftRef.current;
    const right = rightRef.current;
    const glow = glowRef.current;
    if (busy || !button || !full || !left || !right || !glow) return;
    setBusy(true);

    const go = () => {
      router.push(`/past-glory?year=${year}`);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      go();
      return;
    }

    new Audio("/assets/door_knock.wav").play().catch(() => {});
    setSmoothScrollPaused(true);

    // the flood: a warm disc that grows out of the door's own centre until it covers the screen
    const rect = button.getBoundingClientRect();
    const flood = document.createElement("div");
    flood.id = GLORY_FLOOD_ID;
    flood.setAttribute("aria-hidden", "true");
    Object.assign(flood.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      pointerEvents: "none",
      background: "radial-gradient(circle at 50% 50%, #ffe3a0 0%, #f2b84b 30%, #7a1840 70%, #2a0716 100%)",
      clipPath: `circle(0px at ${rect.left + rect.width / 2}px ${rect.top + rect.height * 0.55}px)`,
    });
    document.body.appendChild(flood);
    const reach = Math.hypot(window.innerWidth, window.innerHeight);

    gsap.set([left, right], { visibility: "visible" });
    gsap.set(full, { autoAlpha: 0 });

    const tl = gsap.timeline({ onComplete: go });
    // three knocks: the whole door shudders
    [0, 0.2, 0.38].forEach((at) => {
      tl.to(button, { x: 3, rotate: 0.2, duration: 0.04, ease: "power2.out" }, at)
        .to(button, { x: -1.5, rotate: -0.1, duration: 0.07, ease: "sine.inOut" }, at + 0.04)
        .to(button, { x: 0, rotate: 0, duration: 0.08, ease: "sine.out" }, at + 0.11);
    });
    // the leaves swing outward onto the glow
    tl.to(glow, { opacity: 1, duration: 0.5, ease: "power2.out" }, 0.62)
      .to(left, { rotateY: -100, duration: 0.8, ease: "power2.inOut" }, 0.62)
      .to(right, { rotateY: 100, duration: 0.8, ease: "power2.inOut" }, 0.62)
      // the camera dives through the doorway
      .to(button, { scale: 2.6, duration: 0.9, ease: "power3.in" }, 1.15)
      .to(flood, { clipPath: `circle(${reach}px at ${rect.left + rect.width / 2}px ${rect.top + rect.height * 0.55}px)`, duration: 0.85, ease: "power2.in" }, 1.3);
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
    </div>
  );
}
