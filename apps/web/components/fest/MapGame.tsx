"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Map as MapIcon, X } from "lucide-react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import ShinyText from "@/components/ui/ShinyText";
import { GAME_SRC } from "@/lib/game-mode";
import CampusGameLoader from "./CampusGameLoader";
import { watchCampusGame } from "./campus-game-frame";

const READY_FALLBACK_MS = 15000;
const FADE_MS = 400;

/** Open the same campus game and loading screen from the site footer. */
export default function MapGame() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [closing, setClosing] = useState(false);
  const [progress, setProgress] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const closeTimer = useRef(0);

  // without WebGL 2 the game cannot run, so there is no button (GameIntro's inline check sets __damruGame)
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    setMounted(true);
    setSupported(window.__damruGame !== "off");
  }, []);

  const close = () => {
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      setReady(false);
      setClosing(false);
      setProgress(0);
    }, FADE_MS);
  };
  const closeRefFn = useRef(close);
  useEffect(() => {
    closeRefFn.current = close;
  });

  const visible = open && !closing;
  useEffect(() => {
    const frame = frameRef.current;
    if (!visible || !frame) return;
    return watchCampusGame(frame, setProgress, () => setReady(true), READY_FALLBACK_MS);
  }, [visible]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    // locking the scroll removes the scrollbar, which would widen the page and re-lay out everything behind (the
    // Contact section and its Google Maps frame); padding in its place keeps the layout exactly still
    const scrollbar = window.innerWidth - root.clientWidth;
    const prevOverflow = root.style.overflow;
    const prevPadding = root.style.paddingRight;
    root.style.overflow = "hidden";
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    setSmoothScrollPaused(true);
    // Escape closes it while focus is on the page (inside the game, the game keeps its own keys)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRefFn.current();
    };
    window.addEventListener("keydown", onKey);
    const opener = openerRef.current;
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      root.style.paddingRight = prevPadding;
      // back exactly where the page was, before smooth scrolling picks up again
      window.scrollTo(0, scrollY);
      setSmoothScrollPaused(false);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!visible) return;
    closeRef.current?.focus({ preventScroll: true });
    // the page under the game sleeps while the game covers it (see globals.css), and wakes as it starts fading out
    const root = document.documentElement;
    root.setAttribute("data-game-open", "");
    return () => root.removeAttribute("data-game-open");
  }, [visible]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const loading = open && !ready;

  if (!supported) return null;

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => {
          window.clearTimeout(closeTimer.current);
          setOpen(true);
        }}
        disabled={open}
        aria-busy={loading}
        className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-[#d4af37]/45 bg-[#25091a]/90 px-4 py-2 font-cinzel text-[12px] sm:text-[13px] font-bold tracking-wider text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#d4af37] hover:bg-[#380e28] hover:text-[#fcedcf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] disabled:cursor-wait"
      >
        <MapIcon className={`h-4 w-4 ${loading ? "animate-pulse" : ""}`} strokeWidth={1.8} />
        <ShinyText
          text={loading ? "Opening 3D Campus Map…" : "Explore 3D Campus Map"}
          color="#d4af37"
          shineColor="#ffffff"
          speed={2}
          shineWidth={40}
          softness={0.8}
          trigger="loop"
        />
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            inert={closing}
            aria-label="Damru '26 Fest Ride campus map game"
            className="fixed inset-0 z-[200] bg-[#140505] transition-opacity ease-out"
            style={{
              opacity: visible ? 1 : 0,
              pointerEvents: visible ? "auto" : "none",
              transitionDuration: `${FADE_MS}ms`,
            }}
          >
            <iframe
              ref={frameRef}
              src={GAME_SRC}
              title="Damru '26 Fest Ride: explore the campus"
              className="h-full w-full border-0 transition-opacity ease-out"
              style={{ opacity: ready ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
              aria-hidden={!ready}
              inert={!ready}
              tabIndex={ready ? undefined : -1}
              allow="fullscreen; autoplay; gamepad"
              allowFullScreen
            />
            <CampusGameLoader progress={progress} ready={ready} />
            {/* Keep the close button clear of the game's HUD once it is shown. */}
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close the campus map"
              className={`absolute right-4 z-10 max-sm:right-2.5 ${ready ? "top-[268px] max-sm:top-[176px]" : "top-4"} inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/60 bg-[#25091a]/90 px-3.5 py-2 font-cinzel text-xs font-bold tracking-wider text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.6)] transition-colors hover:bg-[#380e28] hover:text-[#fcedcf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]`}
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
