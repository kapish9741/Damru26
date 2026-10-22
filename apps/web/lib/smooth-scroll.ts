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
  let targetY = 0;
  if (typeof target === "number") {
    targetY = target;
  } else if (typeof document !== "undefined") {
    const el = document.querySelector(target) as HTMLElement | null;
    if (el) {
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr) {
        top += curr.offsetTop;
        curr = curr.offsetParent as HTMLElement | null;
      }
      targetY = Math.max(0, top - navH);
    }
  }

  if (instance) {
    instance.scrollTo(targetY, options);
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "smooth" });
  } else {
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  }
}
