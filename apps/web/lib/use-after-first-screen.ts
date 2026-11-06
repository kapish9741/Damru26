"use client";

import { useEffect, useState } from "react";

/**
 * False on the server and the first render everywhere (so the server HTML and the first client render agree), then:
 * true straight away on a computer; on a phone, true once the intro loader has left and a short beat has passed (or the
 * visitor starts scrolling, or 12s have gone). Heavy pictures far below the first screen use it to hold back their `src`,
 * because the pinned page stack makes the browser think they are near the screen and fetch them at once, competing with
 * the first screen on a phone's connection.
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
    const timers: number[] = [];
    const go = () => {
      cleanup();
      setOk(true);
    };
    const check = () => {
      if (html.hasAttribute("data-loader")) return;
      window.clearTimeout(beat);
      beat = window.setTimeout(go, 1200);
    };
    const obs = new MutationObserver(check);
    obs.observe(html, { attributes: true, attributeFilter: ["data-loader"] });
    window.addEventListener("scroll", go, { passive: true, once: true });
    timers.push(window.setTimeout(go, 12000));
    function cleanup() {
      obs.disconnect();
      window.clearTimeout(beat);
      timers.forEach(window.clearTimeout);
      window.removeEventListener("scroll", go);
    }
    check();
    return cleanup;
  }, []);
  return ok;
}
