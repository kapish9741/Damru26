/**
 * Whether an element can currently be seen. Stacked pages are hidden (visibility hidden / opacity 0) once a later
 * page covers them, but they stay "on screen" for IntersectionObserver, so per-frame animation loops use this to
 * skip their work while hidden. The check is cached for a short moment so calling it every frame stays cheap.
 */
export function shownChecker(el: Element | null, everyMs = 150) {
  let last = -Infinity;
  let shown = true;
  return (now: number) => {
    if (!el || typeof el.checkVisibility !== "function") return true;
    if (now - last >= everyMs) {
      last = now;
      shown = el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    }
    return shown;
  };
}
