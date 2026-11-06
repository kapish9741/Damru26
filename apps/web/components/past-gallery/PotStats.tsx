"use client";

import { r2 } from "@/lib/r2";
import { useEffect, useRef, useState } from "react";
import styles from "./PotStats.module.css";

/** Stage: the potmarquee artwork's grid (1623 wide). Only the band the ribbon and text use is shown (y 20 to 460, so the tall text is not cut off where the ribbon peaks). */
const VIEW = "0 20 1623 440";

/** The ribbon's centre line, written left to right so text reads upright along it; it ends at the centre of the pot's mouth. */
const LINE =
  "M-60,262 C-50.0,264.3 -16.7,271.4 0,276 C16.7,280.6 26.7,285.2 40,289.5 C53.3,293.8 66.7,297.8 80,301.5 C93.3,305.2 106.7,308.8 120,312 C133.3,315.2 146.7,318.2 160,321 C173.3,323.8 186.7,326.3 200,328.5 C213.3,330.7 226.7,332.4 240,334 C253.3,335.6 266.7,337.0 280,338 C293.3,339.0 306.7,339.7 320,340 C333.3,340.3 346.7,340.2 360,340 C373.3,339.8 386.7,339.8 400,339 C413.3,338.2 426.7,336.8 440,335.5 C453.3,334.2 466.7,332.9 480,331 C493.3,329.1 506.7,326.5 520,324 C533.3,321.5 546.7,319.1 560,316 C573.3,312.9 586.7,309.2 600,305.5 C613.3,301.8 626.7,298.1 640,294 C653.3,289.9 666.7,285.6 680,281 C693.3,276.4 706.7,271.7 720,266.5 C733.3,261.3 746.7,255.6 760,250 C773.3,244.4 786.7,238.8 800,233 C813.3,227.2 826.7,221.2 840,215.5 C853.3,209.8 866.7,204.0 880,198.5 C893.3,193.0 906.7,187.7 920,182.5 C933.3,177.3 946.7,172.1 960,167.5 C973.3,162.9 986.7,158.8 1000,155 C1013.3,151.2 1026.7,147.5 1040,144.5 C1053.3,141.5 1066.7,139.2 1080,137 C1093.3,134.8 1106.7,133.0 1120,131.5 C1133.3,130.0 1146.7,128.6 1160,128 C1173.3,127.4 1186.7,127.8 1200,128 C1213.3,128.2 1226.7,128.0 1240,129 C1253.3,130.0 1266.7,132.1 1280,134 C1293.3,135.9 1306.7,137.8 1320,140.5 C1333.3,143.2 1346.7,146.3 1360,150 C1373.3,153.7 1385.8,158.8 1400,162.5 C1424,168.8 1456,186 1478,203";
const LINE_LEN = 1595;

/**
 * One eased fade for the ribbon and the text together (smoothstep, as [x on the stage, opacity]): they melt in over the
 * pot's mouth on the right and melt out together on the left, so the text never fades apart from its ribbon.
 */
const FADE: [number, number][] = [
  [0, 0], [40, 0.07], [80, 0.26], [120, 0.5], [160, 0.74], [200, 0.93], [240, 1],
  [1330, 1], [1367, 0.84], [1404, 0.5], [1441, 0.16], [1478, 0],
];

/** The pot (potfinal.webp, rendered from potfinal.svg: 1041 x 961 with some clear margin) on the stage grid, placed so its mouth sits where the ribbon ends. */
const POT = { x: 1400, y: 165, w: 250, h: 240 };

/**
 * The stats. Add or remove entries here; `w` is the text's width on the stage grid, used to keep a constant gap
 * between neighbours while they travel (measured from the rendered text, so re-measure if the wording changes).
 */
const STATS = [
  { value: "2000+", label: "Footfall", w: 393 },
  { value: "25+", label: "Events", w: 253 },
  { value: "50+", label: "Performances", w: 383 },
  { value: "30+", label: "Colleges", w: 296 },
  { value: "10+", label: "Sponsors", w: 298 },
];

/** Space between neighbouring stats along the ribbon, and how fast they travel (stage units per second). */
const GAP = 70;
const SPEED = 60;

/** Where each stat starts, measured back from the pot, and the length of the whole loop. */
const STARTS = STATS.reduce<number[]>((acc, s, i) => {
  acc.push(i === 0 ? 0 : (acc[i - 1] as number) + (STATS[i - 1] as (typeof STATS)[number]).w + GAP);
  return acc;
}, []);
const PERIOD = STATS.reduce((sum, s) => sum + s.w + GAP, 0);
const TRIP = PERIOD / SPEED;

/** The ribbon: two thin, warm lines side by side along the path. */
const BANDS = [
  { dy: -2, w: 2, color: "#f2b84b" },
  { dy: 5, w: 1.5, color: "#c98a4b" },
];

/**
 * Stats pour out of the pot as text bent along a colourful ribbon. The text rides the ribbon (its start offset
 * moves toward the left) and the ribbon ends at the pot's mouth, so each stat only appears as it leaves the pot,
 * with both fading in over the pot's mouth.
 */
export default function PotStats() {
  const [still, setStill] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  // the pot artwork is fetched once the stats are within a screen of the window, not with the first page load
  const [near, setNear] = useState(false);

  // The stats ride the ribbon by SMIL (<animate> below), which the page's pause for off-screen pages (CSS
  // animation-play-state) does not reach: it re-laid out and repainted the text along the curve on every frame from
  // the moment the page loaded, wherever the visitor was. So it only runs while the ribbon is on screen.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    if (typeof IntersectionObserver === "undefined") return;
    svg.pauseAnimations();
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) svg.unpauseAnimations();
      else svg.pauseAnimations();
    });
    io.observe(svg);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNear(true);
      },
      { rootMargin: "250% 0px" }, // the pot picture is in well before the ribbon is reached
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // reduced motion: smaller text laid end to end from the pot, so all of it fits along the line
  const STILL_SCALE = 0.62;
  let cursor = LINE_LEN - 40;
  const stillOffsets = STATS.map((s) => {
    cursor -= s.w * STILL_SCALE;
    const at = cursor;
    cursor -= 36;
    return at;
  });

  return (
    <div
      ref={wrapRef}
      className={styles.wrap}
      role="group"
      aria-label="Damru in numbers: 2000+ footfall, 25+ events, 50+ performances, 30+ colleges, 10+ sponsors"
    >
      <ul className="sr-only">
        {STATS.map((s) => (
          <li key={s.label}>
            <span>{s.value}</span> <span>{s.label}</span>
          </li>
        ))}
      </ul>
      <svg ref={svgRef} className={`${styles.stage} ${still ? styles.still : ""}`} viewBox={VIEW} aria-hidden="true">
        <defs>
          <path id="pot-stats-line" d={LINE} />
          <linearGradient id="pot-stats-fade" gradientUnits="userSpaceOnUse" x1="0" x2="1623" y1="0" y2="0">
            {FADE.map(([x, o]) => (
              <stop key={x} offset={x / 1623} stopColor="#fff" stopOpacity={o} />
            ))}
          </linearGradient>
          <mask id="pot-stats-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1623" height="542">
            <rect x="0" y="0" width="1623" height="542" fill="url(#pot-stats-fade)" />
          </mask>
        </defs>
        {near && <image href={r2("/pastgallery/potfinal.webp")} x={POT.x} y={POT.y} width={POT.w} height={POT.h} />}
        <g mask="url(#pot-stats-mask)">
          <g fill="none" strokeLinecap="round">
            {BANDS.map((b) => (
              <use key={b.dy} href="#pot-stats-line" transform={`translate(0 ${b.dy})`} stroke={b.color} strokeWidth={b.w} />
            ))}
          </g>
          {STATS.map((s, i) => {
            // the first stat is the one furthest along; each later one follows it by its width plus the gap
            const begin = -(PERIOD - (STARTS[i] as number)) / SPEED;
            return (
              <text key={s.label} className={styles.text} dy={-22}>
                <textPath href="#pot-stats-line" startOffset={still ? stillOffsets[i] : LINE_LEN}>
                  {!still && (
                    <animate
                      attributeName="startOffset"
                      from={LINE_LEN}
                      to={LINE_LEN - PERIOD}
                      dur={`${TRIP}s`}
                      begin={`${begin}s`}
                      repeatCount="indefinite"
                    />
                  )}
                  <tspan className={styles.value}>{s.value}</tspan>
                  <tspan className={styles.label} dx={14}>
                    {s.label}
                  </tspan>
                </textPath>
              </text>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
