"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenis } from "@/lib/smooth-scroll";

/**
 * Page-wide butter-smooth inertial scrolling using Lenis synced with GSAP.
 * Wheel input is eased smoothly; touch stays native and fluid (120 FPS).
 * Skipped for users who prefer reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    gsap.registerPlugin(ScrollTrigger);

    // Phones: Lenis leaves touch scrolling native, yet it still listens to every touchmove on the page with
    // { passive: false }. Such a listener makes the browser wait for the page's JavaScript before it may move the page
    // on each touch step, so any busy frame held the scroll back: that was the lag. On touch-only devices Lenis gets
    // a target that never receives input, so the browser scrolls on its own; scrollTo, stop/start (which locks the
    // page through the lenis-stopped class) and its scroll updates all work as before.
    const touchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

    const lenis = new Lenis({
      ...(touchOnly ? { eventsTarget: document.createElement("div") } : {}),
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      infinite: false,
    });
    setLenis(lenis);

    // ScrollTrigger already listens to native touch scrolling.
    if (!touchOnly) lenis.on("scroll", ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    // no lag smoothing: it makes the scroll clock jump after a slow frame, which shows as a stutter
    gsap.ticker.lagSmoothing(0);

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        gsap.ticker.remove(updateTicker);
        lenis.destroy();
        setLenis(null);
      }
    };
    mediaQuery.addEventListener?.("change", onMotionChange);

    return () => {
      mediaQuery.removeEventListener?.("change", onMotionChange);
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Touch scrolling and its momentum get priority over the ambient animations.
  useEffect(() => {
    if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    const root = document.documentElement;
    const settleMs = 140;
    let timer = 0;
    let lastScroll = 0;
    const settle = () => {
      const remaining = settleMs - (performance.now() - lastScroll);
      if (remaining > 0) {
        timer = window.setTimeout(settle, Math.ceil(remaining));
      } else {
        timer = 0;
        root.removeAttribute("data-touch-scrolling");
      }
    };
    const onScroll = () => {
      lastScroll = performance.now();
      if (timer) return;
      root.setAttribute("data-touch-scrolling", "");
      timer = window.setTimeout(settle, settleMs);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
      root.removeAttribute("data-touch-scrolling");
    };
  }, []);

  return null;
}
