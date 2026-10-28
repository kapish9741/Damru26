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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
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

    lenis.on("scroll", ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateTicker);
    // no lag smoothing: it makes the scroll clock jump after a slow frame, which shows as a stutter
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Phones: while a finger is scrolling the page, the decorative particle animations (sand, wind, petals, embers...)
  // hold still, and they carry on the moment the scroll settles. Each running animation costs a style update on every
  // frame, and on a phone those updates are what made scrolling stutter; nothing is removed, they only pause.
  useEffect(() => {
    if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    const root = document.documentElement;
    let timer = 0;
    const onScroll = () => {
      if (!timer) root.setAttribute("data-touch-scrolling", "");
      else window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = 0;
        root.removeAttribute("data-touch-scrolling");
      }, 140);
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
