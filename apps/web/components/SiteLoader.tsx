"use client";

import { useEffect, useRef, useState } from "react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";

const SRC = "/assets/loading%20animation/khamma_ghani_loader_small.mp4";
// shown at least this long so it never just flashes, and never longer than the cap if something stalls
const MIN_MS = 1500;
const MAX_MS = 12000;
const FADE_MS = 700;

/**
 * Full-screen "Khamma Ghani" loader. It is in the server HTML, so it covers the page from the first paint,
 * and fades out once the window `load` event says every image on the page has loaded.
 */
export default function SiteLoader() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">("show");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    setSmoothScrollPaused(true);
    // autoplay can be refused before hydration; start it again here
    videoRef.current?.play().catch(() => {});

    const started = performance.now();
    let fadeTimer = 0;
    let doneTimer = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      fadeTimer = window.setTimeout(() => {
        setPhase("fade");
        root.style.overflow = prevOverflow;
        setSmoothScrollPaused(false);
        doneTimer = window.setTimeout(() => setPhase("done"), FADE_MS);
      }, Math.max(0, MIN_MS - (performance.now() - started)));
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    const cap = window.setTimeout(finish, MAX_MS);

    return () => {
      window.removeEventListener("load", finish);
      clearTimeout(cap);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      root.style.overflow = prevOverflow;
      setSmoothScrollPaused(false);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-label="Loading Damru"
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#2a0810] transition-opacity ease-out"
      style={{ opacity: phase === "fade" ? 0 : 1, transitionDuration: `${FADE_MS}ms`, pointerEvents: phase === "fade" ? "none" : "auto" }}
    >
      <video
        ref={videoRef}
        src={SRC}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="h-full w-full object-contain [@media(min-aspect-ratio:4/3)]:object-cover"
      />
    </div>
  );
}
