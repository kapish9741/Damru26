"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Ticket } from "lucide-react";
import { scrollToTarget, setSmoothScrollPaused } from "@/lib/smooth-scroll";
import AvifImage from "@/components/ui/AvifImage";
import CampusGameLoader from "./CampusGameLoader";
import { START_LOGO, watchCampusGame } from "./campus-game-frame";
import { GAME_SRC, LEFT_GAME_KEY, type GameMode } from "@/lib/game-mode";


/** Where "Register Now" goes: the events, where every registration lives. Swap in a registration URL here if one exists. */
const REGISTER_TARGET = "#events";

/** If the game never reports ready (a stalled download), it is shown anyway after this long. */
const READY_FALLBACK_MS = 45000;
const FADE_MS = 450;

/**
 * The site opens on the campus game. On a computer the game loads behind the intro loader, so when the loader's doorway
 * opens it shows the game (or a short "preparing" screen if the game is still loading), with its own Start button; on a
 * phone the doorway opens on an "Explore the campus" screen and the game loads when that is tapped (see GameMode).
 * "Register Now" and "Skip to Website" stay at the top the whole time; either one fades the game away, unloads it (its
 * sound and render loop stop) and hands the page back, exactly as it was, at the top or at the events.
 */
export default function GameIntro() {
  const [active, setActive] = useState(true); // the game layer exists
  // null until mounted: the server cannot know the device, and the intro loader covers the screen until then
  const [mode, setMode] = useState<GameMode | null>(null);
  const [requested, setRequested] = useState(false); // "tap" mode: Explore the campus was tapped
  const [progress, setProgress] = useState(0); // the game's own loading bar, 0 to 1
  const [ready, setReady] = useState(false); // the game's world is built and its Start button works
  const [leaving, setLeaving] = useState(false); // fading out
  const [siteOnly, setSiteOnly] = useState(false); // refreshed after leaving the game: opens on the website
  const frameRef = useRef<HTMLIFrameElement>(null);
  const leaveTimer = useRef(0);
  // where to go once the game is gone and the page scrolls again (Register Now)
  const goTo = useRef<string | null>(null);
  // the game is downloading / running in the frame
  const loading = mode === "auto" || (mode === "tap" && requested);

  useEffect(() => {
    const m = window.__damruGame ?? "tap";
    setMode(m);
    // no WebGL 2: the game cannot run here, so the page opens straight onto the website; so does a refresh after the
    // visitor already left the game in this tab
    if (window.__damruSkipGame) setSiteOnly(true);
    if (m === "off" || window.__damruSkipGame) setActive(false);
    const root = document.documentElement;
    const checkStartup = () => {
      if (root.hasAttribute("data-no-game")) setActive(false);
    };
    const watch = new MutationObserver(checkStartup);
    watch.observe(root, { attributeFilter: ["data-no-game"] });
    checkStartup();
    return () => watch.disconnect();
  }, []);

  // start the download: on a computer the inline script has normally done it already (this covers a client-side render)
  useEffect(() => {
    const frame = frameRef.current;
    if (loading && frame && !frame.getAttribute("src") && !window.__damruSkipGame) frame.src = GAME_SRC;
  }, [loading]);

  // While the game is up the page behind holds still: no scrolling (the same lock the loader uses), smooth scrolling
  // paused, and the game overlay sits on top of the page at z-[300].
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const prev = {
      overflow: root.style.overflow,
      gutter: root.style.scrollbarGutter,
    };
    root.style.overflow = "hidden";
    root.style.scrollbarGutter = "stable";
    setSmoothScrollPaused(true);
    // the loader hands scrolling back when it finishes; while the game is up it stays paused
    const loaderWatch = new MutationObserver(() => setSmoothScrollPaused(true));
    loaderWatch.observe(root, { attributes: true, attributeFilter: ["data-loader"] });
    return () => {
      loaderWatch.disconnect();
      root.style.overflow = prev.overflow;
      root.style.scrollbarGutter = prev.gutter;
      setSmoothScrollPaused(false);
    };
  }, [active]);

  // the page under the game sleeps while the game covers it (see globals.css), and wakes as the game starts fading out
  useEffect(() => {
    if (!active || leaving) return;
    const root = document.documentElement;
    root.setAttribute("data-game-open", "");
    return () => root.removeAttribute("data-game-open");
  }, [active, leaving]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!active || !loading || !frame) return;
    return watchCampusGame(frame, setProgress, () => setReady(true), READY_FALLBACK_MS);
  }, [active, loading]);

  const leave = (target?: string) => {
    if (leaving) return;
    try {
      sessionStorage.setItem(LEFT_GAME_KEY, "1"); // a refresh now opens the website, not the game
    } catch {}
    // Skip to Website (no target): the intro loader plays again over the fading game and opens onto the site
    if (!target) window.dispatchEvent(new Event("damru:replay-loader"));
    setLeaving(true);
    goTo.current = target ?? null;
    // The game would otherwise keep drawing its 3D scene at full speed all through the fade, taking the processor and
    // graphics from the website just as it takes over (the site lagged for a second or two after Skip). Its frame loop
    // is held from the moment it is left: its last frame stays on screen and fades out exactly as before, and the game
    // is unloaded when the fade ends. Its files are not touched.
    try {
      const w = frameRef.current?.contentWindow;
      if (w) w.requestAnimationFrame = () => 0;
    } catch {
      // the game keeps running through the fade, as before
    }
    leaveTimer.current = window.setTimeout(() => setActive(false), FADE_MS);
  };

  // once the game is gone and the scroll lock released (the effect cleanup above runs first), go where asked
  useEffect(() => {
    if (active || !goTo.current) return;
    const target = goTo.current;
    goTo.current = null;
    const raf = window.requestAnimationFrame(() => scrollToTarget(target));
    return () => window.cancelAnimationFrame(raf);
  }, [active]);
  const leaveRef = useRef(leave);
  useEffect(() => {
    leaveRef.current = leave;
  });

  // Escape skips the game while focus is on the page (inside the game, the game keeps its own keys)
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.documentElement.hasAttribute("data-loader")) leaveRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // The game runs in a same-site frame, so it shares the page's main thread, and it draws its 3D scene every frame. During
  // the loader's doorway zoom that made the zoom drop to about half its frame rate. So for the zoom alone the game's
  // frame loop is held (its canvas keeps showing its last frame, its Start screen), and it carries on the moment the
  // zoom has finished; the game caps each step at 0.05s, so it resumes without a jump. Its files are not touched.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const loader = document.getElementById("damru-loader");
    if (!loader || !root.hasAttribute("data-loader")) return;
    let win: (Window & typeof globalThis) | null = null;
    let original: typeof window.requestAnimationFrame | null = null;
    let held: FrameRequestCallback[] = [];
    const hold = () => {
      const w = frameRef.current?.contentWindow as (Window & typeof globalThis) | null;
      if (original || !w) return;
      win = w;
      original = w.requestAnimationFrame;
      w.requestAnimationFrame = (cb: FrameRequestCallback) => {
        held.push(cb);
        return 0;
      };
    };
    const release = () => {
      if (!win || !original) return;
      win.requestAnimationFrame = original;
      const queued = held;
      held = [];
      for (const cb of queued) original.call(win, cb);
      original = null;
    };
    const watch = new MutationObserver(() => {
      if (loader.getAttribute("data-phase") === "exit" && root.hasAttribute("data-loader")) hold();
      if (!root.hasAttribute("data-loader")) {
        release();
        watch.disconnect();
      }
    });
    watch.observe(loader, { attributes: true, attributeFilter: ["data-phase"] });
    watch.observe(root, { attributes: true, attributeFilter: ["data-loader"] });
    return () => {
      watch.disconnect();
      release();
    };
  }, [active]);

  // Phones: on the game's start screen the buttons' usual spot (178px down, clear of the in-game map and buttons, which
  // the start screen does not show) ran into the Damru logo, so while the start screen is up they sit in the top corner.
  // The game hides its start screen (#intro) by its `hidden` attribute; it is only watched.
  const [onStartScreen, setOnStartScreen] = useState(false);
  useEffect(() => {
    if (!active || !ready) return;
    const intro = frameRef.current?.contentDocument?.getElementById("intro");
    if (!intro) return;
    const update = () => setOnStartScreen(!intro.hidden);
    const watch = new MutationObserver(update);
    watch.observe(intro, { attributes: true, attributeFilter: ["hidden"] });
    update();
    return () => {
      watch.disconnect();
      setOnStartScreen(false);
    };
  }, [active, ready]);
  // (the site's own Explore / preparing screens leave the top corner free in the same way)
  const startScreenTop =
    (onStartScreen || (mode !== null && !ready)) && typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches
      ? "calc(12px + env(safe-area-inset-top, 0px))"
      : undefined;

  // tell the intro loader the game is ready, so it can finish its animation and open onto it (see SiteLoader); on a
  // phone it opens onto the Explore screen, and without WebGL 2 onto the website, without waiting for anything
  const openable = ready || mode === "tap" || mode === "off" || siteOnly;
  useEffect(() => {
    if (!openable) return;
    const root = document.documentElement;
    root.setAttribute("data-game-ready", "");
    return () => root.removeAttribute("data-game-ready");
  }, [openable]);

  // in the server HTML too, so the intro loader knows from the first moment that the page opens on the game
  const marker = <span hidden data-game-intro="" />;
  if (!active) return null;

  const pill =
    "inline-flex items-center justify-center gap-1.5 rounded-full border px-4 py-2 font-cinzel text-[14px] font-bold tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.55)] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37] max-sm:px-3 max-sm:py-1.5 max-sm:text-[12.5px]";

  return (
    <>
      {marker}
      {/* The game layer is in the server HTML, and MODE_SCRIPT right after the frame gives it its src on a computer, so
          the browser starts loading the game while it is still reading the page, instead of after the site's JavaScript
          has run; on a phone the frame stays empty until the game is asked for. It sits in <main>, which is hidden while the game is up, so it is made visible itself (a visible child of a
          hidden parent shows); being fixed and on z-300, it covers the screen exactly as before. */}
    <div
      id="damru-game-intro"
      role="dialog"
      aria-modal="true"
      aria-label="Damru '26 Fest Ride: explore the campus"
      // above the site and its navbar, below the intro loader, whose doorway opens onto it
      className="fixed inset-0 z-[300] bg-[#140505] transition-opacity ease-out"
      style={{
        opacity: leaving ? 0 : 1,
        transitionDuration: `${FADE_MS}ms`,
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      {/* no src here: MODE_SCRIPT (lib/game-mode.ts, rendered by app/page.tsx) or the effect above sets it once it is known the game should load */}
      <iframe
        ref={frameRef}
        // MODE_SCRIPT gives it a src before React hydrates (so the game starts downloading early): an intended difference
        suppressHydrationWarning
        id="damru-game-frame"
        title="Damru '26 Fest Ride: explore the campus"
        className="h-full w-full border-0 transition-opacity ease-out"
        style={{ opacity: ready ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
        allow="fullscreen; autoplay; gamepad"
      />

      {/* phones: the game only loads when asked for, so the doorway opens on this light screen first */}
      {mode === "tap" && !requested && (
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-6 text-center">
          {/* the hero's backdrop (already loaded for the page behind), dimmed like the game's own start screen */}
          <AvifImage
            src="/assets/new_bg-fx.webp"
            alt=""
            aria-hidden="true"
            width={1740}
            height={904}
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
          <div
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(52, 12, 28, 0.72), rgba(14, 4, 9, 0.94) 72%)" }}
          />
          <div className="relative flex flex-col items-center">
            <img
              src={START_LOGO}
              alt="Damru '26"
              width={4968}
              height={2701}
              decoding="async"
              draggable={false}
              className="h-auto max-h-[26vh] w-[min(300px,64vw)] object-contain"
              style={{
                filter: "drop-shadow(0 6px 26px rgba(0, 0, 0, 0.6)) drop-shadow(0 1px 8px rgba(254, 230, 182, 0.32))",
              }}
            />
            <p className="mt-6 max-w-[32ch] font-cinzel text-[13px] font-semibold leading-relaxed tracking-wide text-[#fcedcf]/85">
              Walk the campus in 3D: ride the camel, race the e-cart and find every place.
            </p>
            <button
              type="button"
              onClick={() => setRequested(true)}
              className="mt-7 rounded-full border border-[#ffecbe]/70 px-10 py-3.5 font-cinzel text-[15px] font-bold uppercase tracking-[0.2em] text-[#2a0716] transition-transform active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fcedcf]"
              style={{
                background: "linear-gradient(180deg, #f6dc8c 0%, #d4af37 52%, #b38a24 100%)",
                boxShadow:
                  "0 0 0 4px rgba(212, 175, 55, 0.14), 0 10px 32px rgba(212, 175, 55, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
              }}
            >
              Explore the campus
            </button>
            <p className="mt-3.5 text-[11px] tracking-wide text-[#fcedcf]/50">A 3D game · best on Wi-Fi</p>
          </div>
        </div>
      )}

      {/* while the game is still building its world (on a computer, only if the loader finished first) */}
      {loading && <CampusGameLoader progress={progress} ready={ready} />}

      {/* always at the top: centred below the game's hint line on wider screens; on phones, on the right under the
          game's own Map / Sound / Full screen buttons, where its HUD leaves room */}
      <div
        style={startScreenTop === undefined ? undefined : { top: startScreenTop }}
        className="absolute left-1/2 top-[72px] z-10 flex -translate-x-1/2 items-center gap-2.5 max-sm:left-auto max-sm:right-2.5 max-sm:top-[178px] max-sm:translate-x-0 max-sm:flex-col max-sm:items-end max-sm:gap-2">
        <button
          type="button"
          onClick={() => leave(REGISTER_TARGET)}
          className={`${pill} border-[#d4af37] bg-[#d4af37] text-[#2a0716] hover:bg-[#f0cd6a]`}
        >
          <Ticket className="h-4 w-4 max-sm:h-3.5 max-sm:w-3.5" strokeWidth={2} />
          <span>Register Now</span>
        </button>
        <button
          type="button"
          onClick={() => leave()}
          className={`${pill} border-[#d4af37]/60 bg-[#25091a]/90 text-[#d4af37] hover:bg-[#380e28] hover:text-[#fcedcf]`}
        >
          <span>Skip to Website</span>
          <ArrowRight className="h-4 w-4 max-sm:h-3.5 max-sm:w-3.5" strokeWidth={2} />
        </button>
      </div>
    </div>
    </>
  );
}
