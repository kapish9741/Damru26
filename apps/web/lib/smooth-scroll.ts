import type Lenis from "lenis";

/** The page-wide Lenis instance, set by <SmoothScroll />. Null until mounted or when reduced motion is on. */
let instance: Lenis | null = null;

export function setLenis(next: Lenis | null) {
  instance = next;
}

export function getLenis() {
  return instance;
}

/** Pause or resume smooth scrolling (e.g. while a modal owns the scroll). */
export function setSmoothScrollPaused(paused: boolean) {
  if (!instance) return;
  if (paused) instance.stop();
  else instance.start();
}

/** Scroll to a pixel offset or a CSS selector, eased by Lenis when it is running, native smooth otherwise. */
export function scrollToTarget(target: number | string, options?: { duration?: number }) {
  if (instance) {
    instance.scrollTo(target, options);
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  }
}
