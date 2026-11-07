"use client";

import { r2 } from "@/lib/r2";
import { useAfterFirstScreen } from "@/lib/use-after-first-screen";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { GLORY_FLOOD_ID } from "@/lib/glory-entry";
import { trackEvent } from "@/lib/analytics";
import dynamic from "next/dynamic";
import styles from "./PastGallery.module.css";

// the corridor (and three.js with it) is only fetched once a door is knocked on, not with the page
const loadCorridor = () => import("./GloryCorridor");
const GloryCorridor = dynamic(loadCorridor, { ssr: false });

/**
 * One edition's door. Knocking on it clears the other door away, brings this one to the centre of the screen, plays
 * the knock, shudders the door, swings both leaves open onto a
 * dark doorway, walks the camera in until the dark fills the screen, and opens onto the corridor, which fades in out of it.
 */
/** The "Damru 2024 / 2025" captions under the doors. */
function doorCaptions() {
  return Array.from(document.querySelectorAll<HTMLElement>(`.${styles.doorCaption}`));
}

/** Every other Past Glory door on the page. */
function otherDoors(self: HTMLElement | null) {
  return Array.from(document.querySelectorAll<HTMLElement>(`.${styles.doorButton}`)).filter((b) => b !== self);
}

export default function GloryDoor({ year }: { year: 2024 | 2025 }) {
  const late = useAfterFirstScreen(); // the door pictures are fetched once the first screen is done, not only when scrolled near
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fullRef = useRef<HTMLImageElement>(null);
  const leftRef = useRef<HTMLImageElement>(null);
  const rightRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [inside, setInside] = useState(false);
  // containers whose clipping was lifted for the zoom, with their own overflow value to put back
  const unclipped = useRef<[HTMLElement, string, string][]>([]);

  // as the doors come near the screen, the corridor and its photos are fetched in the background, so a knock opens
  // onto a corridor that is already full
  useEffect(() => {
    const button = buttonRef.current;
    if (!button || typeof IntersectionObserver === "undefined") return;
    let idle = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const start = () => void loadCorridor().then((m) => m.preloadCorridor()).catch(() => {});
        idle =
          typeof window.requestIdleCallback === "function"
            ? window.requestIdleCallback(start, { timeout: 2000 })
            : window.setTimeout(start, 200);
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(button);
    return () => {
      io.disconnect();
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  // once the corridor is up, the door quietly closes again behind it, ready for the way back
  const resetDoor = () => {
    const button = buttonRef.current;
    const parts = [button, button?.parentElement, fullRef.current, leftRef.current, rightRef.current, glowRef.current];
    gsap.set(parts.filter(Boolean), { clearProps: "all" });
    // and the other door and both captions, faded out while this one opened, are back for the way out
    gsap.set([...otherDoors(button), ...doorCaptions()], { clearProps: "opacity,visibility" });
    // and the boxes that were opened up for the zoom clip their contents again
    unclipped.current.forEach(([el, overflow, zIndex]) => {
      el.style.overflow = overflow;
      el.style.zIndex = zIndex;
    });
    unclipped.current = [];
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
    trackEvent("glory_door_open", { year });
    setBusy(true);
    // the corridor and its photos (usually already fetched as the doors scrolled into view); the walk-in ends on the
    // flood, and only opens onto the corridor once the photos are in, so it never opens empty (capped, so a dead
    // network can't leave the visitor waiting)
    const ready = Promise.race([
      loadCorridor()
        .then((m) => m.preloadCorridor())
        .catch(() => {}),
      new Promise<void>((r) => window.setTimeout(r, 8000)),
    ]);

    const open = () => {
      setInside(true);
      window.setTimeout(() => {
        document.getElementById(GLORY_FLOOD_ID)?.remove();
        resetDoor();
      }, 1000);
    };
    const go = () => void ready.then(open);

    setSmoothScrollPaused(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      go();
      return;
    }

    const knock = new Audio("/assets/door_knock.wav");
    knock.preload = "auto";

    // the flood: the page's own background (the gallery's maroon easing into plum) settling over the screen as the
    // camera passes through the doorway, so there is no new colour, and no black, to cut to
    const flood = document.createElement("div");
    flood.id = GLORY_FLOOD_ID;
    flood.setAttribute("aria-hidden", "true");
    Object.assign(flood.style, {
      position: "fixed",
      inset: "0",
      zIndex: "9999",
      pointerEvents: "none",
      background: "linear-gradient(to bottom, #3a0a24 0%, #3a0a24 45%, #2a0c20 72%, #210717 86%, #170410 100%)",
      opacity: "0",
    });
    document.body.appendChild(flood);

    // where the door has to travel to stand in the middle of what is on screen of its section (the section clips
    // anything outside it, so the door is centred and sized inside that visible box, below the navbar)
    const slot = button.parentElement;
    const rect = button.getBoundingClientRect();
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
    const sec = (slot?.closest(`.${styles.pastGlorySection}`) as HTMLElement | null)?.getBoundingClientRect();
    const top = Math.max(navH, sec?.top ?? navH);
    const bottom = Math.min(window.innerHeight, sec?.bottom ?? window.innerHeight);
    const leftEdge = Math.max(0, sec?.left ?? 0);
    const rightEdge = Math.min(window.innerWidth, sec?.right ?? window.innerWidth);
    const boxH = Math.max(1, bottom - top);
    const boxW = Math.max(1, rightEdge - leftEdge);
    const grow = Math.max(0.5, Math.min(1.6, (boxH * 0.86) / rect.height, (boxW * 0.8) / rect.width));
    const dx = (leftEdge + rightEdge) / 2 - (rect.left + rect.width / 2);
    const dy = (top + bottom) / 2 - (rect.top + rect.height / 2);

    // the frame (the full image) stays; the two clipped panels on top of it are what swing open
    gsap.set([left, right], { visibility: "visible", filter: "brightness(1)" });
    gsap.set(button, { transformOrigin: "50% 54%" });
    // the door being entered rises above everything around it, so nothing crosses it on its way to the centre
    // it scales about the door itself (not the slot, which also holds the caption), so the door lands dead centre
    const slotRect = slot?.getBoundingClientRect();
    const origin = slotRect
      ? `${rect.left + rect.width / 2 - slotRect.left}px ${rect.top + rect.height / 2 - slotRect.top}px`
      : "50% 50%";
    if (slot) gsap.set(slot, { position: "relative", zIndex: 50, transformOrigin: origin });
    // the section (and anything around it that clips) would cut the door off in a hard rectangle as it zooms in,
    // so that clipping is lifted for the walk-in and restored when the door resets
    // ...and the growing door is lifted above the rest of its page: otherwise the footer's headings, which come later
    // in the page's stacking order, drew over it as it grew and flickered in and out of view. Only
    // boxes that are already positioned take the z-index, so nothing is re-laid out; all of it is put back on reset.
    const unclip = () => {
      for (let el = slot?.parentElement ?? null; el && el.tagName !== "MAIN"; el = el.parentElement) {
        const cs = getComputedStyle(el);
        const clips = cs.overflow !== "visible";
        // (not the page wrapper itself, the child of <main>: lifting that would also put the page above the navbar)
        const positioned = cs.position !== "static" && el.parentElement?.tagName !== "MAIN";
        if (!clips && !positioned) continue;
        unclipped.current.push([el, el.style.overflow, el.style.zIndex]);
        if (clips) el.style.overflow = "visible";
        if (positioned) el.style.zIndex = "97";
      }
    };
    const others = otherDoors(button);

    const tl = gsap.timeline({ onComplete: go });
    // 1. the other door vanishes
    tl.to([...others, ...doorCaptions()], { autoAlpha: 0, duration: 0.35, ease: "power1.out" }, 0);
    // 2. this door glides to the centre of the screen and steps a little closer
    if (slot) tl.to(slot, { x: dx, y: dy, scale: grow, duration: 0.75, ease: "power3.inOut" }, 0.2);
    // 3. three knocks: the whole door shudders
    const k = 1.05;
    tl.call(() => void knock.play().catch(() => {}), undefined, k);
    [0, 0.2, 0.38].forEach((at) => {
      tl.to(button, { x: 3, rotate: 0.2, duration: 0.04, ease: "power2.out" }, k + at)
        .to(button, { x: -1.5, rotate: -0.1, duration: 0.07, ease: "sine.inOut" }, k + at + 0.04)
        .to(button, { x: 0, rotate: 0, duration: 0.08, ease: "sine.out" }, k + at + 0.11);
    });
    // 4. the latch gives: both leaves swing slowly and smoothly inward (away from the viewer), turning from the light
    tl.set(glow, { opacity: 1 }, k + 0.55)
      .to([left, right], { filter: "brightness(0.6)", duration: 1.5, ease: "sine.inOut" }, k + 0.7)
      .to(left, { rotateY: 84, duration: 1.5, ease: "power2.inOut" }, k + 0.7)
      .to(right, { rotateY: -84, duration: 1.5, ease: "power2.inOut" }, k + 0.7)
      // the door's drop shadow fades away before the walk-in: a filter on the growing door made the browser redraw the
      // whole door through it on every frame of the zoom, which flickered; it comes back when the door resets
      .to(button, { filter: "drop-shadow(0px 18px 30px rgba(0, 0, 0, 0))", duration: 0.3, ease: "sine.out" }, k + 1.2)
      .set(button, { filter: "none" }, k + 1.5)
      // 5. the camera walks in through the doorway, and the page's own background fills the screen
      .call(unclip, undefined, k + 1.5)
      .to(button, { scale: 5, duration: 1.5, ease: "power2.inOut" }, k + 1.5)
      .to(flood, { opacity: 1, duration: 1.1, ease: "sine.inOut" }, k + 1.95);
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
          src={r2("/assets/contact_us_door.webp")}
          alt=""
          className={styles.doorFull}
          width={1164}
          height={1351}
          loading={late ? "eager" : "lazy"} fetchPriority="low"
          decoding="async"
          draggable={false}
        />
        <img
          loading={late ? "eager" : "lazy"} fetchPriority="low"
          ref={leftRef}
          src={r2("/assets/contact_us_door_left.webp")}
          alt=""
          className={`${styles.doorLeaf} ${styles.doorLeafLeft}`}
          width={582}
          height={1351}
          draggable={false}
        />
        <img
          loading={late ? "eager" : "lazy"} fetchPriority="low"
          ref={rightRef}
          src={r2("/assets/contact_us_door_right.webp")}
          alt=""
          className={`${styles.doorLeaf} ${styles.doorLeafRight}`}
          width={582}
          height={1351}
          draggable={false}
        />
      </button>
      <p className={styles.doorCaption} aria-hidden="true">
        Damru {year}
      </p>
      {inside && <GloryCorridor onClose={leaveCorridor} year={year} />}
    </div>
  );
}
