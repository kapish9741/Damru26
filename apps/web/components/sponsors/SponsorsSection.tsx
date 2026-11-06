"use client";

import { r2 } from "@/lib/r2";
import { documentTop } from "@/lib/smooth-scroll";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  DUST_PUFFS,
  SAND_STREAMS,
  SAND_GRAINS,
  SPONSOR_COPY,
  SPONSOR_TIERS,
  WIND_STREAKS,
  type Sponsor,
  type SponsorTier,
} from "@/data/sponsors";
import Bunting from "./Bunting";
import { decodeImage } from "@/lib/decode-image";
import { useAfterFirstScreen } from "@/lib/use-after-first-screen";
import styles from "./SponsorsSection.module.css";

interface Entry {
  key: string;
  sponsor: Sponsor;
  tier: SponsorTier;
}

const ENTRIES: Entry[] = SPONSOR_TIERS.flatMap((tier) =>
  tier.sponsors.map((sponsor, i) => ({ key: `${tier.id}-${i}`, sponsor, tier })),
);

/**
 * Sponsors section of the page. The scene is /assets/sponsors_new_bg.png, used unchanged as the
 * backdrop: only the dunes and the air move. Sponsors sit in a grid of logo boxes.
 */
export default function SponsorsSection() {
  const reduce = useReducedMotion();
  const late = useAfterFirstScreen(); // once the first screen is done the logos load at once (they are already cached), not when scrolled near
  const ref = useRef<HTMLElement>(null);
  // the scene is fetched and decoded as soon as the page mounts (long before it scrolls in), and fades in once ready
  const [sceneReady, setSceneReady] = useState(false);
  useEffect(() => {
    let live = true;
    void decodeImage(r2("/assets/sponsors_new_bg.webp")).then(() => live && setSceneReady(true));
    return () => {
      live = false;
    };
  }, []);

  // the marquee rows stay still until this page is actually on the screen, and stop again when it leaves
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) el.setAttribute("data-live", "");
      else el.removeAttribute("data-live");
    }, { rootMargin: "-20% 0px -20% 0px" }); // live once it reaches the middle of the screen (the page can be taller than the screen)
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The content starts a little lower and keeps sliding down as the section scrolls through the viewport.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, 140]);
  // Phones scroll on the browser's own thread, so a drift set from JavaScript scroll events trails the page and made
  // the content jitter as this page slid up over the events. Where the browser can tie an animation to the page's
  // scroll itself, phones get the very same drift that way instead, in step with the scroll. Its curve is worked out
  // from the layout: 0 when the section's top reaches the bottom of the screen, rising until the page pins, holding
  // while it is pinned, rising again once it is released, 140px when its bottom has left the top.
  const [driftCss, setDriftCss] = useState<string | null>(null);
  useEffect(() => {
    const supported =
      window.matchMedia("(hover: none) and (pointer: coarse)").matches &&
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()") &&
      CSS.supports("animation-range", "0px 100px");
    const sec = ref.current;
    if (!supported || reduce || !sec) return;
    let wrapper: HTMLElement | null = sec.parentElement;
    while (wrapper && getComputedStyle(wrapper).position !== "sticky") wrapper = wrapper.parentElement;
    const main = wrapper?.parentElement;
    if (!wrapper || !main) return;
    const pin = wrapper;
    const build = () => {
      const vh = window.innerHeight;
      const h = sec.offsetHeight;
      const span = vh + h; // the scroll over which the drift would run 0 to 140px if nothing were pinned
      const nat = documentTop(sec);
      const wrapNat = documentTop(pin);
      const inWrap = nat - wrapNat;
      const pinCs = getComputedStyle(pin);
      const stick = parseFloat(pinCs.top) || 0;
      const marginBottom = parseFloat(pinCs.marginBottom) || 0;
      const start = nat - vh; // top at the bottom of the screen
      let pinAt = nat - stick - inWrap; // top reaches its sticky line
      let release = documentTop(main) + main.offsetHeight - pin.offsetHeight - marginBottom - stick; // pushed off by the end of the page
      if (release < pinAt) release = pinAt = start + span; // never pinned
      const held = Math.min(1, Math.max(0, (pinAt - start) / span)); // progress while pinned
      const end = release + (1 - held) * span;
      const pct = (y: number) => (((y - start) / (end - start)) * 100).toFixed(3);
      const px = (p: number) => (140 * p).toFixed(2);
      setDriftCss(
        `@keyframes damru-sponsors-drift{0%{transform:translateY(0)}${pct(pinAt)}%{transform:translateY(${px(held)}px)}` +
          `${pct(release)}%{transform:translateY(${px(held)}px)}100%{transform:translateY(140px)}}` +
          `.damru-sponsors-drift{animation:damru-sponsors-drift 1ms linear both;animation-timeline:scroll(root block);` +
          `animation-range:${start.toFixed(1)}px ${end.toFixed(1)}px;animation-play-state:running!important}`,
      );
    };
    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };
    build();
    // the page's height settles as images and fonts load, which moves where the section pins and is released
    const watch = new ResizeObserver(soon);
    watch.observe(main);
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("resize", soon);
    };
  }, [reduce]);

  return (
    <section ref={ref} id="sponsors" className={styles.section} aria-labelledby="sponsors-title" data-scene={sceneReady ? "ready" : "loading"} style={{ "--scene": `url("${r2("/assets/sponsors_new_bg.webp")}")` } as CSSProperties}>
      {/* Static scene: sky and castle stay exactly as drawn */}
      <div className={styles.scene} aria-hidden="true" />

      {/* Moving dunes: the same art, clipped to the dune band */}
      <div className={styles.dunes} aria-hidden="true">
        <div className={styles.sand} />
      </div>

      {/* Air: sand grains, dust and wind streaks */}
      <div className={styles.air} aria-hidden="true">
        {WIND_STREAKS.map((s, i) => (
          <span
            key={`streak-${i}`}
            className={styles.streak}
            style={
              {
                "--top": `${s.top}%`,
                "--width": `${s.width}px`,
                "--dur": `${s.dur}s`,
                "--delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {DUST_PUFFS.map((p, i) => (
          <span
            key={`puff-${i}`}
            className={styles.puff}
            style={
              {
                "--top": `${p.top}%`,
                "--size": `${p.size}px`,
                "--dur": `${p.dur}s`,
                "--delay": `${p.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {SAND_STREAMS.map((s, i) => (
          <span
            key={`sand-${i}`}
            className={styles.stream}
            style={
              {
                "--top": `${s.top}%`,
                "--w": `${s.w}px`,
                "--h": `${s.h}px`,
                "--dur": `${s.dur}s`,
                "--delay": `${s.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        {SAND_GRAINS.map((g, i) => (
          <span
            key={`grain-${i}`}
            className={styles.grain}
            style={
              {
                "--top": `${g.top}%`,
                "--size": `${g.size}px`,
                "--dur": `${g.dur}s`,
                "--delay": `${g.delay}s`,
                "--rise": `${g.rise}px`,
                "--tone": g.tone,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {driftCss && <style>{driftCss}</style>}
      <motion.div
        className={`${styles.content}${driftCss ? " damru-sponsors-drift" : ""}`}
        style={{ y: reduce || driftCss ? 0 : drift }}
      >
        <h2 id="sponsors-title" className={styles.title}>
          <span className="sr-only">{SPONSOR_COPY.title}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            loading={late ? "eager" : "lazy"}
            src={r2("/assets/past_sponsors_heading.webp")}
            alt=""
            aria-hidden="true"
            width={1600}
            height={478}
            decoding="async"
            draggable={false}
            className={styles.titleImg}
          />
        </h2>

        <svg className={styles.defs} aria-hidden="true" focusable="false">
          <defs>
            {/* wobbles the edge of each sticker, so it looks hand-cut */}
            <filter id="sticker-wobble" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="7" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
        </svg>
        <motion.ul
          className={styles.grid}
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ staggerChildren: reduce ? 0 : 0.05 }}
        >
          {ENTRIES.map(({ key, sponsor }, i) => (
            <motion.li
              key={key}
              variants={
                reduce
                  ? { hidden: { opacity: 0 }, shown: { opacity: 1 } }
                  : {
                      hidden: { opacity: 0, y: 24 },
                      shown: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 16 } },
                    }
              }
            >
              {sponsor.href ? (
                <a
                  href={sponsor.href}
                  target="_blank"
                  rel="noopener sponsored"
                  className={styles.logoBox}
                  style={{ "--delay": `${-((i * 0.9) % 5)}s`, "--dur": `${4.6 + (i % 4) * 0.5}s` } as CSSProperties}
                >
                  <span className={styles.logoFrame}>
                    {sponsor.logo ? (
                      <img
                        decoding="async"
                        loading={late ? "eager" : "lazy"}
                        className={styles.logo}
                        src={sponsor.logo}
                        alt={sponsor.name}
                        title={sponsor.name}
                      />
                    ) : (
                      <span className={styles.logoName}>{sponsor.name}</span>
                    )}
                  </span>
                </a>
              ) : (
                <div
                  className={styles.logoBox}
                  style={{ "--delay": `${-((i * 0.9) % 5)}s`, "--dur": `${4.6 + (i % 4) * 0.5}s` } as CSSProperties}
                >
                  <span className={styles.logoFrame}>
                    {sponsor.logo ? (
                      <img
                        decoding="async"
                        loading={late ? "eager" : "lazy"}
                        className={styles.logo}
                        src={sponsor.logo}
                        alt={sponsor.name}
                        title={sponsor.name}
                      />
                    ) : (
                      <span className={styles.logoName}>{sponsor.name}</span>
                    )}
                  </span>
                </div>
              )}
            </motion.li>
          ))}
        </motion.ul>

        {/* phones: the same stickers as three rows drifting past, alternating direction (each row holds two copies, so
            its loop has no seam) */}
        <div className={styles.marquees}>
          {[0, 1, 2].map((row) => {
            // each row carries its own third of the list, so the rows never show the same logos together. (Each row
            // used to carry the whole list: about 120 stickers, each with its own animated layer and noise filters,
            // which on phones was enough memory for the browser to close the page when it scrolled back up to them.)
            const order = ENTRIES.slice(Math.floor((ENTRIES.length * row) / 3), Math.floor((ENTRIES.length * (row + 1)) / 3));
            return (
              <div key={row} className={styles.marquee}>
                <div
                  className={`${styles.marqueeTrack} ${row === 1 ? styles.marqueeReverse : ""} ${row === 2 ? styles.marqueeSlow : ""}`}
                  style={{ "--items": order.length } as CSSProperties}
                >
                  {[0, 1].flatMap((copy) =>
                    order.map(({ key, sponsor }, i) => (
                      <div
                        key={`${copy}-${key}`}
                        className={styles.marqueeItem}
                        aria-hidden={copy === 1 ? true : undefined}
                      >
                        {sponsor.href ? (
                          <a
                            href={sponsor.href}
                            target="_blank"
                            rel="noopener sponsored"
                            className={styles.logoBox}
                            style={{ "--delay": `${-((i * 0.9) % 5)}s`, "--dur": `${4.6 + (i % 4) * 0.5}s` } as CSSProperties}
                          >
                            <span className={styles.logoFrame}>
                              {sponsor.logo ? (
                                <img
                                  decoding="async"
                                  loading={late ? "eager" : "lazy"}
                                  className={styles.logo}
                                  src={sponsor.logo}
                                  alt={copy === 1 || row > 0 ? "" : sponsor.name}
                                  style={{ "--scale": sponsor.scale ?? 1 } as CSSProperties}
                                />
                              ) : (
                                <span className={styles.logoName}>{sponsor.name}</span>
                              )}
                            </span>
                          </a>
                        ) : (
                          <div
                            className={styles.logoBox}
                            style={{ "--delay": `${-((i * 0.9) % 5)}s`, "--dur": `${4.6 + (i % 4) * 0.5}s` } as CSSProperties}
                          >
                            <span className={styles.logoFrame}>
                              {sponsor.logo ? (
                                <img
                                  decoding="async"
                                  loading={late ? "eager" : "lazy"}
                                  className={styles.logo}
                                  src={sponsor.logo}
                                  alt={copy === 1 || row > 0 ? "" : sponsor.name}
                                  style={{ "--scale": sponsor.scale ?? 1 } as CSSProperties}
                                />
                              ) : (
                                <span className={styles.logoName}>{sponsor.name}</span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    )),
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      <Bunting />
    </section>
  );
}
