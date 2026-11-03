"use client";

import { sendGAEvent } from "@next/third-parties/google";

export type EventParams = Record<string, string | number | boolean | undefined>;

/**
 * SSR-safe, non-throwing GA4 event tracker.
 * Dispatches to window.gtag if available, falls back to sendGAEvent if dataLayer exists.
 */
export function trackEvent(name: string, params?: EventParams): void {
  if (typeof window === "undefined") return;

  try {
    const win = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      dataLayer?: unknown[];
    };

    if (typeof win.gtag === "function") {
      win.gtag("event", name, params);
    } else if (Array.isArray(win.dataLayer)) {
      sendGAEvent("event", name, params ?? {});
    }
  } catch {
    // Analytics should never throw or disrupt user interactions
  }
}

