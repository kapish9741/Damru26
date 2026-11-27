"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { FEST_DATES } from "@/lib/fest";
import {
  ARCH_H,
  ARCH_W,
  GAME_LOADER_LIMIT_MS,
  HOLE_D,
  KEYFRAMES_CSS,
  LEFT_D,
  LOADER_EXIT_MS,
  PIVOT_Y_PCT,
  RIGHT_D,
  SITE_LOADER_LIMIT_MS,
  solveExitScale,
} from "./loaderGeometry";
import styles from "./SiteLoader.module.css";

declare global {
  interface Window {
    /** performance.now() when the loader's markup was parsed (set by the inline script in layout.tsx) */
    __damruT0?: number;
    /** ms from first paint at which the arch finished drawing (set by the inline script) */
    __damruDone?: number;
    /** the page has loaded (or the game is ready): lets the arch's progress run on to 100% */
    __damruFinish?: boolean;
    /** when the inline script forces the arch to complete, ms from first paint */
    __damruForceAt?: number;
    /** deadline for starting the current loader exit. */
    __damruLoaderLimit?: number;
  }
}

// exit timing (ms from first paint)
const MIN_EXIT_MS = 2200; // the intro has played out
const HERO_MAX_MS = 1800; // brief head start for visible hero images
const SKIP_AFTER_MS = 800; // a click, tap or key press after this skips straight to the exit
const REDUCED_MIN_MS = 600;
const HOLD_MS = 500; // after the arch completes: its burst and sheen play, then the doorway opens
const EXIT_REDUCED_MS = 300;

/** Dispatched on window to play the loader again over the page (the game's Skip to Website). */
export const REPLAY_EVENT = "damru:replay-loader";

const SUB_TEXT = FEST_DATES.loaderSubText;

// tip burst: seven small stars fly 24-38px out from the arch's tip
const BURST = [-168, -128, -92, -52, -14, 24, 158].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const d = 24 + ((i * 5) % 15);
  return { bx: `${(Math.cos(a) * d).toFixed(1)}px`, by: `${(Math.sin(a) * d).toFixed(1)}px` };
});

// motes: left/top are % of the arch; they drift up 40-80px over 3-5s and twinkle between 30% and 70% opacity
const MOTES = [
  [14, 66, 5, 60, 4.2, 0.9], [26, 80, 4, 48, 3.4, 1.4], [70, 74, 5, 72, 4.6, 1.0], [84, 62, 4, 52, 3.8, 2.1],
  [50, 88, 4, 44, 3.2, 1.7], [10, 46, 4, 56, 4.4, 2.6], [90, 44, 5, 64, 3.6, 1.2], [36, 56, 3, 40, 3.0, 2.9],
  [62, 52, 3, 80, 4.8, 0.95], [22, 34, 4, 58, 3.9, 2.3], [78, 32, 3, 46, 3.3, 3.1], [48, 24, 4, 70, 4.1, 1.55],
] as const;

/**
 * Full-screen intro loader. The markup and its CSS keyframes are in the server HTML, so the intro starts on the first
 * paint and keeps running while the page's JavaScript loads; this component only decides when to leave.
 *
 * The arch follows the page's load progress until the site can open or the startup deadline expires.
 */
export default function SiteLoader() {
  // "Skip to Website" on the campus game plays the loader again (components/fest/GameIntro): a fresh run, keyed
  const [run, setRun] = useState(0);
  useEffect(() => {
    const again = () => {
      window.__damruT0 = performance.now();
      window.__damruDone = undefined; // the arch is drawn afresh (see LoaderRun)
      window.__damruFinish = false;
      document.documentElement.removeAttribute("data-force-exit");
      setRun((n) => n + 1);
    };
    window.addEventListener(REPLAY_EVENT, again);
    return () => window.removeEventListener(REPLAY_EVENT, again);
  }, []);
  return <LoaderRun key={run} replay={run > 0} />;
}

function LoaderRun({ replay }: { replay: boolean }) {
  const [phase, setPhase] = useState<"intro" | "exit" | "done">("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = window.__damruT0 ?? performance.now();
    const now = () => performance.now() - t0;

    // The inline watchdog may have already opened the site before this component hydrated.
    if (html.hasAttribute("data-force-exit")) {
      setPhase("done");
      return;
    }

    const gameMode = !replay && Boolean(document.querySelector("[data-game-intro]")) &&
      window.__damruGame !== "off" && !window.__damruSkipGame && !html.hasAttribute("data-no-game");
    const maxMs = gameMode && window.__damruGame === "auto" ? GAME_LOADER_LIMIT_MS : SITE_LOADER_LIMIT_MS;
    window.__damruLoaderLimit = maxMs;
    window.__damruForceAt = maxMs - 1500;
    html.setAttribute("data-loader", ""); // locks scrolling (see globals.css)
    if (maxMs === GAME_LOADER_LIMIT_MS) html.setAttribute("data-game-wait", "");
    const timers: number[] = [];
    if (replay && rootRef.current) {
      // the replayed loader's arch is drawn by the clock (the page is already loaded): the inline script drove the first one
      const root = rootRef.current;
      const anims = root.getAnimations?.({ subtree: true }) ?? [];
      anims.forEach((a) => {
        const n = (a as CSSAnimation).animationName ?? "";
        if (/^damru(Wedge|Spark)/.test(n)) a.play();
      });
      timers.push(window.setTimeout(() => {
        (root.getAnimations?.({ subtree: true }) ?? []).forEach((a) => {
          const n = (a as CSSAnimation).animationName ?? "";
          if (n === "damruSheen" || /burst/.test(n)) a.play();
        });
        window.__damruDone = now();
        window.dispatchEvent(new Event("damru:done"));
      }, 1000));
    }
    setSmoothScrollPaused(true);

    let exiting = false;
    let readyToOpen = false;
    let gameWatch: MutationObserver | null = null;
    const shift = () => Number(html.getAttribute("data-greet-shift")) || 0;
    const minExit = () => (reduce ? REDUCED_MIN_MS : MIN_EXIT_MS + shift());

    const onSkip = () => {
      if (!gameMode && now() >= SKIP_AFTER_MS) exit();
    };
    const exit = () => {
      if (exiting) return;
      exiting = true;
      gameWatch?.disconnect();
      // the game is not ready yet: rather than open onto a waiting screen, the doorway opens straight onto the website
      // and the game is left out (GameIntro removes it, and globals.css hides it at once)
      if (gameMode && !html.hasAttribute("data-game-ready")) html.setAttribute("data-no-game", "");
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
      const root = rootRef.current;
      const arch = archRef.current;
      if (!reduce && root && arch) {
        // how far the doorway must grow to fill this screen (measured once)
        const s = solveExitScale(window.innerWidth, window.innerHeight, arch.getBoundingClientRect().width);
        root.style.setProperty("--exit-scale", String(s));
      }
      setPhase("exit");
      timers.push(
        window.setTimeout(
          () => {
            html.removeAttribute("data-loader"); // scrolling is back
            html.removeAttribute("data-game-wait");
            setSmoothScrollPaused(false);
            setPhase("done");
          },
          reduce ? EXIT_REDUCED_MS : LOADER_EXIT_MS,
        ),
      );
    };
    const attempt = () => {
      if (exiting || !readyToOpen) return;
      const doneAt = window.__damruDone;
      if (doneAt === undefined) return;
      const target = Math.min(maxMs, Math.max(minExit(), doneAt + HOLD_MS));
      const remaining = target - now();
      if (remaining <= 0) exit();
      else timers.push(window.setTimeout(attempt, remaining));
    };

    let heroReady = false;
    const checkReady = () => {
      if (exiting || readyToOpen || !heroReady) return;
      if (gameMode && !html.hasAttribute("data-game-ready")) return;
      readyToOpen = true;
      window.__damruFinish = true;
      attempt();
    };
    if (gameMode) {
      gameWatch = new MutationObserver(checkReady);
      gameWatch.observe(html, { attributeFilter: ["data-game-ready"] });
    }

    // Give the landing artwork a head start. Fonts, the loader mascot and every offscreen
    // request can finish independently. A failed decode is also safe to reveal.
    const hero = document.getElementById("hero");
    const images = Array.from(hero?.querySelectorAll("img") ?? []).filter(
      (img) => img.loading !== "lazy" && img.getClientRects().length > 0,
    );
    const markHeroReady = () => {
      if (exiting || heroReady) return;
      heroReady = true;
      checkReady();
    };
    void Promise.allSettled(images.map((img) => img.decode?.())).then(markHeroReady);
    timers.push(window.setTimeout(markHeroReady, Math.max(0, HERO_MAX_MS - now())));

    window.addEventListener("damru:done", attempt);
    window.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onSkip);
    timers.push(window.setTimeout(exit, Math.max(0, maxMs - now())));

    return () => {
      exiting = true;
      window.removeEventListener("damru:done", attempt);
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
      timers.forEach(window.clearTimeout);
      gameWatch?.disconnect();
      html.removeAttribute("data-game-wait");
      html.removeAttribute("data-loader");
      setSmoothScrollPaused(false);
    };
  }, [replay]);

  if (phase === "done") return null;

  const draw = "1000ms linear paused both"; // the arch reveal: held paused, its time set by the load progress (LOADER_SCRIPT)

  return (
    <div ref={rootRef} id="damru-loader" role="status" data-phase={phase} suppressHydrationWarning className={replay ? `${styles.root} ${styles.replay}` : styles.root}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES_CSS }} />
      <span className="sr-only">Loading</span>

      <div className={styles.bg} />

      <div className={styles.group} aria-hidden="true">
        <div ref={archRef} className={styles.arch}>
          {/* arch artwork, drawn complete and revealed by the covers; it grows through the doorway at the exit */}
          <div className={styles.scaler}>
            <svg className={styles.layer} viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}>
              <path className={styles.overlay} d={HOLE_D} />
            </svg>
            <svg className={`${styles.layer} ${styles.glowLayer}`} viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}>
              <path className={styles.glow} d={LEFT_D} />
              <path className={styles.glow} d={RIGHT_D} />
            </svg>
            <svg className={`${styles.layer} ${styles.strokeLayer}`} viewBox={`0 0 ${ARCH_W} ${ARCH_H}`}>
              <path className={styles.stroke} d={LEFT_D} />
              <path className={styles.stroke} d={RIGHT_D} />
            </svg>

            <div className={`${styles.wedge} ${styles.wedgeL}`}>
              <div
                className={`${styles.cover} ${styles.coverL}`}
                style={{ top: `${PIVOT_Y_PCT}%`, animation: `damruWedgeL ${draw}` }}
              />
            </div>
            <div className={`${styles.wedge} ${styles.wedgeR}`}>
              <div
                className={`${styles.cover} ${styles.coverR}`}
                style={{ top: `${PIVOT_Y_PCT}%`, animation: `damruWedgeR ${draw}` }}
              />
            </div>

            <i className={styles.spark} style={{ animation: `damruSparkL ${draw}` }} />
            <i className={styles.spark} style={{ animation: `damruSparkR ${draw}` }} />
            <i className={styles.sheen} style={{ animation: "damruSheen 600ms linear paused backwards" }} />
            {BURST.map((b, i) => (
              <i key={i} className={`${styles.burst} ${styles.star}`} style={{ "--bx": b.bx, "--by": b.by } as CSSProperties} />
            ))}
          </div>

          <div className={styles.content}>
            <div className={styles.mascotOut}>
              <div className={styles.mascotFloat}>
                <div className={styles.mascotIn}>
                  <div className={styles.mascotNod}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className={styles.mascot}
                      src="/assets/loader-mascot.webp"
                      width={560}
                      height={408}
                      alt=""
                      draggable={false}
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.greetOut} data-greet>
              <p lang="hi" data-text="खम्मा घणी" className={`${styles.greet} font-rozha`}>
                खम्मा घणी
              </p>
            </div>

            <div className={styles.subOut}>
              <p className={`${styles.sub} font-cinzel`}>
                {Array.from(SUB_TEXT).map((ch, i) => (
                  <span key={i} className={styles.subLetter} style={{ "--i": i } as CSSProperties}>
                    {ch}
                  </span>
                ))}
              </p>
            </div>

            <div className={styles.motes}>
              {MOTES.map(([left, top, size, rise, dur, delay], i) => (
                <i
                  key={i}
                  className={`${styles.mote} ${styles.star}`}
                  style={
                    {
                      left: `${left}%`,
                      top: `${top}%`,
                      width: size,
                      height: size,
                      "--rise": `-${rise}px`,
                      "--dur": `${dur}s`,
                      "--delay": `${delay}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.deco} aria-hidden="true">
        <div className={styles.pattern} />
        <div className={styles.dusk} />
      </div>

      <div className={styles.veil} aria-hidden="true" />

      {/* without scripts the loader would sit there forever; hide it and unlock scrolling */}
      <noscript>
        <style>{"#damru-loader{display:none!important}html[data-loader]{overflow:visible!important}"}</style>
      </noscript>
    </div>
  );
}
