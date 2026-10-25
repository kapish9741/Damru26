"use client";

/**
 * Legacy lock module replaced by native CSS sticky pinning and Lenis inertial scrolling.
 * No-op stubs preserved for backwards compatibility.
 */
export interface StackedSectionInfo {
  element: HTMLElement;
  belowNav: boolean;
  tall: boolean;
  z: number;
  id?: string;
}

export function registerStackedSection(_info: StackedSectionInfo) {
  return () => {};
}

export function recomputeLockPoints() {}
export function checkStackingArrival() {}
export function lockAtPoint(_index: number) {}
export function releaseLock(_direction: "down" | "up") {}
export function startProgrammaticScroll(_targetScrollY: number) {}
export function finishProgrammaticScroll(_targetScrollY: number) {}
