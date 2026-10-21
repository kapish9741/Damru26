"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenis } from "@/lib/smooth-scroll";

/**
 * Page-wide smooth (inertial) scrolling. Wheel input is eased; touch stays native.
 * Skipped for people who prefer reduced motion. Keeps GSAP ScrollTrigger in step with the eased scroll.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
    });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    return () => {
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
