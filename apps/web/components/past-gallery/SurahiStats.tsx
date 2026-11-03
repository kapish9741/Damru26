"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./SurahiStats.module.css";

/** Spout tip in surahi.svg, as a share of the image's width and height (measured from the artwork). */
const TIP_X = 0.297;
const TIP_Y = 0.18;
/** The canvas reaches this far past the tip on its right and bottom sides (matches the CSS). */
const PAD = 24;

/** One cubic Bézier, drawn for a 300px trip: it leaves along the spout's angle and rises up and to the left. */
const CURVE = [
  [0, 0],
  [-85, -55],
  [-190, -95],
  [-265, -150],
] as const;
const BASE_TRIP = 300;
/** Surahi height the curve was drawn for (the largest size). */
const BASE_H = 340;

const POOL = 48;
const GOLD = "#f2b84b";
const CREAM = "#fff3dc";

interface Star {
  live: boolean;
  age: number;
  life: number;
  trip: number;
  wobble: number;
  phase: number;
  spread: number;
  size: number;
  sprite: number;
}

/** A soft-glowing four-point star, drawn once per colour. */
function makeSprite(color: string): HTMLCanvasElement {
  const n = 64;
  const c = document.createElement("canvas");
  c.width = n;
  c.height = n;
  const g = c.getContext("2d");
  if (!g) return c;
  const m = n / 2;
  const glow = g.createRadialGradient(m, m, 0, m, m, m);
  glow.addColorStop(0, "rgba(255, 226, 150, 0.55)");
  glow.addColorStop(0.35, "rgba(242, 184, 75, 0.18)");
  glow.addColorStop(1, "rgba(242, 184, 75, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, n, n);
  const r = n * 0.3;
  const pinch = r * 0.18;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(m, m - r);
  g.quadraticCurveTo(m + pinch, m - pinch, m + r, m);
  g.quadraticCurveTo(m + pinch, m + pinch, m, m + r);
  g.quadraticCurveTo(m - pinch, m + pinch, m - r, m);
  g.quadraticCurveTo(m - pinch, m - pinch, m, m - r);
  g.fill();
  return c;
}

const bez = (t: number, i: 0 | 1) => {
  const u = 1 - t;
  return (
    u * u * u * CURVE[0][i] +
    3 * u * u * t * CURVE[1][i] +
    3 * u * t * t * CURVE[2][i] +
    t * t * t * CURVE[3][i]
  );
};
const bezTan = (t: number, i: 0 | 1) => {
  const u = 1 - t;
  return (
    3 * u * u * (CURVE[1][i] - CURVE[0][i]) +
    6 * u * t * (CURVE[2][i] - CURVE[1][i]) +
    3 * t * t * (CURVE[3][i] - CURVE[2][i])
  );
};

export default function SurahiStats() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const art = artRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !art || !canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = [makeSprite(GOLD), makeSprite(GOLD), makeSprite(GOLD), makeSprite(CREAM)];
    const pool: Star[] = Array.from({ length: POOL }, () => ({
      live: false, age: 0, life: 1, trip: 1, wobble: 0, phase: 0, spread: 0, size: 5, sprite: 0,
    }));

    let cw = 0;
    let ch = 0;
    let k = 1;
    let dpr = 1;
    let interval = 0.11;
    let acc = 0;
    let raf = 0;
    let last = 0;
    let inView = false;

    const spawn = (age: number) => {
      const s = pool.find((p) => !p.live);
      if (!s) return;
      s.live = true;
      s.age = age;
      s.life = 2.5 + Math.random() * 1.5;
      s.trip = (250 + Math.random() * 100) / BASE_TRIP;
      s.wobble = (Math.random() * 2 - 1);
      s.phase = Math.random() * Math.PI * 2;
      s.spread = Math.random() * 2 - 1;
      s.size = 3 + Math.random() * 7;
      s.sprite = Math.floor(Math.random() * sprites.length);
    };

    /** Draws one star at progress u (0..1 of its life); tw is a twinkle phase in radians. */
    const drawStar = (s: Star, u: number, tw: number) => {
      const e = 1 - Math.pow(1 - u, 2.2); // fast at the spout, slowing as it rises
      const m = k * s.trip;
      const tx = bezTan(e, 0);
      const ty = bezTan(e, 1);
      const len = Math.hypot(tx, ty) || 1;
      // sideways: a small wobble, and a spread that widens to about ±20px by the end
      const side = (s.wobble * 6 * Math.sin(s.phase + u * 9) + s.spread * 20 * e) * k;
      const x = cw - PAD + bez(e, 0) * m + (-ty / len) * side;
      const y = ch - PAD + bez(e, 1) * m + (tx / len) * side;
      const grow = u < 0.1 ? 0.3 + 0.7 * (u / 0.1) : 1;
      const fade = u > 0.65 ? 1 - (u - 0.65) / 0.35 : 1;
      const twinkle = 1 + 0.15 * Math.sin(tw);
      const px = s.size * k * grow * twinkle * 2.4;
      ctx.globalAlpha = Math.max(0, fade * (0.925 + 0.075 * Math.sin(tw + 1.7) + 0.075));
      ctx.drawImage(sprites[s.sprite] as HTMLCanvasElement, x - px / 2, y - px / 2, px, px);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt;
      while (acc >= interval) {
        acc -= interval;
        spawn(acc);
      }
      ctx.clearRect(0, 0, cw, ch);
      for (const s of pool) {
        if (!s.live) continue;
        s.age += dt;
        if (s.age >= s.life) {
          s.live = false;
          continue;
        }
        drawStar(s, s.age / s.life, s.phase + s.age * 5);
      }
      ctx.globalAlpha = 1;
      if (inView && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduced || raf || !inView || document.hidden) return;
      last = performance.now(); // resume without a jump
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    /** About 6 still stars along the curve, for reduced motion. */
    const drawStill = () => {
      ctx.clearRect(0, 0, cw, ch);
      for (let i = 0; i < 6; i++) {
        const s = pool[i] as Star;
        s.trip = 1;
        s.wobble = 0;
        s.spread = (i % 2 ? 1 : -1) * 0.4;
        s.size = 4 + (i % 3) * 2;
        s.sprite = i % sprites.length;
        s.phase = 0;
        drawStar(s, 0.12 + i * 0.12, 0);
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = canvas.clientWidth;
      ch = canvas.clientHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      k = art.clientHeight / BASE_H;
      interval = window.innerWidth < 768 ? 0.22 : 0.11;
      if (reduced) drawStill();
    };

    resize();
    // pre-warm: the stream is already flowing when the section comes into view
    if (!reduced) {
      for (let a = 4; a > 0; a -= interval) spawn(a);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(art);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        if (inView) start();
        else stop();
      },
      { rootMargin: "100px" },
    );
    io.observe(wrap);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={wrapRef} className={styles.wrap}>
      <p className={styles.stats}>
        <span>
          <span className={styles.value}>2000+</span> footfall
        </span>
        <span className={styles.star} aria-hidden="true">
          ✦
        </span>
        <span>
          <span className={styles.value}>200+</span> competitions
        </span>
      </p>
      <div ref={artRef} className={styles.art} aria-hidden="true">
        <Image
          src="/pastgallery/surahi.svg"
          alt=""
          fill
          sizes="(max-width: 768px) 180px, 24vw"
          unoptimized
          className={styles.img}
        />
        <canvas ref={canvasRef} className={styles.stream} />
      </div>
    </div>
  );
}
