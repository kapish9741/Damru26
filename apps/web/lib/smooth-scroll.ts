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

/**
 * Where an element sits in the document, as if nothing were stuck. The pinned (sticky) pages report where they are
 * stuck right now instead of where they rest, so the ones above the current page gave a target at the current scroll
 * position and the navbar link did nothing. Sticky ancestors are held in the flow for the moment of the reading
 * (nothing is painted in between) and put back exactly as they were.
 */
export function documentTop(el: HTMLElement) {
  const held: [HTMLElement, string, string][] = [];
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    if (getComputedStyle(n).position === "sticky") held.push([n, n.style.position, n.style.top]);
  }
  held.forEach(([n]) => {
    n.style.position = "relative";
    n.style.top = "auto";
  });
  let top = 0;
  for (let curr: HTMLElement | null = el; curr; curr = curr.offsetParent as HTMLElement | null) top += curr.offsetTop;
  held.forEach(([n, position, stickyTop]) => {
    n.style.position = position;
    n.style.top = stickyTop;
  });
  return top;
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
      targetY = Math.max(0, documentTop(el) - navH);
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
