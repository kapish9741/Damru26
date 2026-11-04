"use client";

import { r2 } from "@/lib/r2";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";
import { FEST_DATES } from "@/lib/fest";
import {
  ARCH_H,
  ARCH_W,
  HOLE_D,
  KEYFRAMES_CSS,
  LEFT_D,
  PIVOT_Y_PCT,
  RIGHT_D,
  SKYLINE_D,
  SKY_H,
  SKY_W,
  solveExitScale,
} from "./loaderGeometry";
import styles from "./SiteLoader.module.css";

declare global {
  interface Window {
    /** performance.now() when the loader's markup was parsed (set by the inline script in layout.tsx) */
    __damruT0?: number;
  }
}

// exit timing (ms from first paint)
const MIN_EXIT_MS = 2200; // the intro has played out
const MAX_MS = 5000; // hard cap
// When the page opens on the campus game (components/fest/GameIntro), the loader keeps looping until the game is ready,
// then lets its intro finish and opens onto it. On a slow connection it does not wait longer than this.
const GAME_MAX_MS = 15000;
// ...and while the game is building its 3D world (8-10s live on many devices) the loader keeps playing, so the visitor
// lands on the playable game. Only when it takes far longer than that does the loader give up on it: once the page is
// ready it opens straight onto the website and the game is left out (never onto a waiting screen). A fast device still
// opens onto the game as soon as it is ready.
const GAME_WAIT_MS = 12000;
// the longest the loader waits for the landing page's images, counted from the start (see heroReady)
const HERO_MAX_MS = 10000;
const SKIP_AFTER_MS = 800; // a click, tap or key press after this skips straight to the exit
const REDUCED_MIN_MS = 600;
const EXIT_MS = 1050;
const EXIT_REDUCED_MS = 300;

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
 * Exit: through the jharokha. It starts at 2.2s (later if the greeting's font made it late) or when the page is ready,
 * whichever is later, and never after 5s; a click, tap or key press after 0.8s skips to it.
 */
export default function SiteLoader() {
  const [phase, setPhase] = useState<"intro" | "exit" | "done">("intro");
  const rootRef = useRef<HTMLDivElement>(null);
  const archRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = window.__damruT0 ?? performance.now();
    const now = () => performance.now() - t0;

    // On a very slow device the script can start after the loader's no-script fallbacks have already taken it away
    // (the inline safety net in layout.tsx at 5s, the CSS fade at 6.5s). It must not come back or lock the page again.
    // (On the home page the game is waited for from the first moment, see GameIntro, so those fallbacks stand down and a
    // late script still runs the loader as usual.)
    const gameIntro = !!document.querySelector("[data-game-intro]") && !html.hasAttribute("data-no-game");
    if (html.hasAttribute("data-force-exit") || (now() > 6000 && !gameIntro)) {
      // and a game that is still building is left out, so no "waiting" screen shows (see exit below)
      if (document.querySelector("[data-game-intro]") && !html.hasAttribute("data-game-ready")) {
        html.setAttribute("data-no-game", "");
      }
      html.removeAttribute("data-loader");
      setPhase("done");
      return;
    }

    html.setAttribute("data-loader", ""); // locks scrolling (see globals.css)
    setSmoothScrollPaused(true);

    const timers: number[] = [];
    let exiting = false;
    let loadedAt: number | null = null;
    const shift = () => Number(html.getAttribute("data-greet-shift")) || 0;
    const minExit = () => (reduce ? REDUCED_MIN_MS : MIN_EXIT_MS + shift());

    // the home page opens on the campus game: wait for it (see GAME_MAX_MS), and no skipping half way
    const gameMode = gameIntro; // no game on iOS
    const maxMs = gameMode ? GAME_MAX_MS : MAX_MS;
    if (gameMode) html.setAttribute("data-game-wait", ""); // tells the inline safety net in layout.tsx to stand down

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
          reduce ? EXIT_REDUCED_MS : EXIT_MS,
        ),
      );
    };
    const attempt = () => {
      if (exiting) return;
      const elapsed = now();
      if (elapsed >= maxMs) return exit();
      if (loadedAt === null) return;
      const target = Math.min(maxMs, Math.max(minExit(), loadedAt));
      if (elapsed >= target) return exit();
      timers.push(window.setTimeout(attempt, target - elapsed)); // re-checked then, in case the greeting ran late
    };
    const onLoad = () => {
      loadedAt = now();
      attempt();
    };

    // the landing page behind the game is ready too: every image in the hero has loaded and is decoded, ready to paint,
    // and the fonts are in, so skipping the game (or finishing it) never opens onto a half-drawn page. A broken image
    // counts as done, and the caps above (maxMs) still apply whatever happens.
    let heroReady = false;
    const hero = document.getElementById("hero") ?? document.getElementById("home"); // the landing page (FestHero)
    if (hero) {
      const imgDone = (img: HTMLImageElement) =>
        new Promise<void>((resolve) => {
          const decode = () => {
            if (img.naturalWidth > 0) img.decode().then(resolve, () => resolve());
            else resolve();
          };
          if (img.complete) decode();
          else {
            img.addEventListener("load", decode, { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          }
        });
      // (a lazy image that is not laid out, hidden on this screen size, would never load, so it is not waited for)
      const imgs = Array.from(hero.querySelectorAll("img")).filter(
        (img) => img.loading !== "lazy" || img.getClientRects().length > 0,
      );
      const ready = () => {
        if (heroReady) return;
        heroReady = true;
        if (gameMode) checkGame();
      };
      void Promise.all([...imgs.map(imgDone), document.fonts?.ready]).then(ready, ready);
      timers.push(window.setTimeout(ready, HERO_MAX_MS)); // a slow image never holds the loader for long
    } else heroReady = true;

    // ready to leave: the page has loaded, or on the home page, the campus game is ready to play (and the landing page
    // behind it, see heroReady)
    let gameWatch: MutationObserver | null = null;
    const checkGame = () => {
      if (loadedAt === null && heroReady && (html.hasAttribute("data-game-ready") || now() >= GAME_WAIT_MS)) onLoad();
    };
    if (gameMode) {
      const check = checkGame;
      gameWatch = new MutationObserver(check);
      gameWatch.observe(html, { attributes: true, attributeFilter: ["data-game-ready"] });
      check();
      timers.push(window.setTimeout(check, Math.max(0, GAME_WAIT_MS - now()))); // stop waiting for the game (see GAME_WAIT_MS)
    } else if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    window.addEventListener("pointerdown", onSkip);
    window.addEventListener("keydown", onSkip);
    timers.push(window.setTimeout(exit, Math.max(0, maxMs - now())));

    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pointerdown", onSkip);
      window.removeEventListener("keydown", onSkip);
      timers.forEach(window.clearTimeout);
      gameWatch?.disconnect();
      html.removeAttribute("data-game-wait");
      html.removeAttribute("data-loader");
      setSmoothScrollPaused(false);
    };
  }, []);

  if (phase === "done") return null;

  const draw = "1100ms linear 200ms backwards"; // the arch reveal: 0.20s to 1.30s

  return (
    <div ref={rootRef} id="damru-loader" role="status" data-phase={phase} className={styles.root}>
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
            <i className={styles.sheen} style={{ animation: "damruSheen 600ms linear 1300ms backwards" }} />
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
                      src={r2("/assets/loader-mascot.webp")}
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
        <svg className={styles.skyline} viewBox={`0 0 ${SKY_W} ${SKY_H}`} preserveAspectRatio="xMidYMax slice">
          <path d={SKYLINE_D} />
        </svg>
      </div>

      <div className={styles.veil} aria-hidden="true" />

      {/* without scripts the loader would sit there forever; hide it and unlock scrolling */}
      <noscript>
        <style>{"#damru-loader{display:none!important}html[data-loader]{overflow:visible!important}"}</style>
      </noscript>
    </div>
  );
}
