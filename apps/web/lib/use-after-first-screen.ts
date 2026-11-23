"use client";

import { useEffect, useState } from "react";

/**
 * False on the server and the first render everywhere (so the server HTML and the first client render agree), then:
 * true straight away on a computer. On a phone, wait until the intro loader and any active scroll have cleared.
 * Heavy pictures below the first screen use this to avoid competing with the first screen or the first swipe.
 */
export function useAfterFirstScreen(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(hover: none) and (pointer: coarse)").matches) {
      setOk(true);
      return;
    }
    const html = document.documentElement;
    let beat = 0;
    let scrolled = false;
    let loaderTimedOut = false;
    const go = () => {
      if (html.hasAttribute("data-touch-scrolling")) return;
      cleanup();
      setOk(true);
    };
    const check = () => {
      window.clearTimeout(beat);
      if (html.hasAttribute("data-touch-scrolling")) {
        scrolled = true;
        return;
      }
      if (html.hasAttribute("data-loader") && !loaderTimedOut) return;
      // Leave room for a second swipe before starting the lower sections' image work.
      beat = window.setTimeout(go, scrolled ? 450 : 1200);
    };
    const obs = new MutationObserver(check);
    obs.observe(html, { attributeFilter: ["data-loader", "data-touch-scrolling"] });
    const loaderTimeout = window.setTimeout(() => {
      loaderTimedOut = true;
      check();
    }, 12000);
    function cleanup() {
      obs.disconnect();
      window.clearTimeout(beat);
      window.clearTimeout(loaderTimeout);
    }
    check();
    return cleanup;
  }, []);
  return ok;
}
