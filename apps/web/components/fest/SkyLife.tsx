import React from "react";

/**
 * Moving scenery for the events backdrop: a turning sun-ray mandala, Jaipur-style
 * kites, a flock of pigeons, marigold petals and rising embers. Pure CSS animation (see globals.css), no JS.
 */

const KITES = [
  { top: "11%", size: 54, dur: 78, delay: -20, colors: ["#e8337f", "#f4c81c", "#1d8a5c", "#f08a1c"] },
  { top: "24%", size: 40, dur: 96, delay: -62, colors: ["#f4c81c", "#e8337f", "#f08a1c", "#fff4d6"] },
  { top: "6%", size: 34, dur: 120, delay: -90, colors: ["#1d8a5c", "#f08a1c", "#e8337f", "#f4c81c"] },
  { top: "36%", size: 46, dur: 88, delay: -38, colors: ["#f08a1c", "#fff4d6", "#e8337f", "#1d8a5c"] },
  { top: "17%", size: 30, dur: 110, delay: -6, colors: ["#e8337f", "#1d8a5c", "#f4c81c", "#f08a1c"] },
];

const PETALS = [
  { x: 5, size: 9, dur: 24, delay: -3 },
  { x: 13, size: 12, dur: 31, delay: -17 },
  { x: 22, size: 8, dur: 27, delay: -9 },
  { x: 31, size: 11, dur: 35, delay: -26 },
  { x: 40, size: 9, dur: 29, delay: -12 },
  { x: 49, size: 13, dur: 33, delay: -20 },
  { x: 58, size: 8, dur: 26, delay: -5 },
  { x: 66, size: 11, dur: 36, delay: -30 },
  { x: 74, size: 9, dur: 28, delay: -14 },
  { x: 82, size: 12, dur: 32, delay: -22 },
  { x: 90, size: 8, dur: 25, delay: -8 },
  { x: 96, size: 10, dur: 30, delay: -18 },
];

const EMBERS = [
  { x: 8, s: 3, dur: 9, delay: -2, dx: 30 },
  { x: 19, s: 2, dur: 12, delay: -7, dx: -24 },
  { x: 29, s: 3, dur: 10, delay: -4, dx: 18 },
  { x: 41, s: 2, dur: 13, delay: -9, dx: -30 },
  { x: 52, s: 3, dur: 11, delay: -1, dx: 26 },
  { x: 63, s: 2, dur: 9, delay: -6, dx: -16 },
  { x: 74, s: 3, dur: 12, delay: -10, dx: 22 },
  { x: 86, s: 2, dur: 10, delay: -3, dx: -28 },
  { x: 93, s: 3, dur: 13, delay: -8, dx: 14 },
];

const FLOCK = [
  { x: 0, y: 0, d: 0 },
  { x: 38, y: 14, d: 0.12 },
  { x: 40, y: -16, d: 0.3 },
  { x: 82, y: 26, d: 0.2 },
  { x: 86, y: -28, d: 0.4 },
  { x: 126, y: 6, d: 0.08 },
  { x: 168, y: -4, d: 0.34 },
];

function Kite({ size, colors }: { size: number; colors: string[] }) {
  return (
    <svg
      viewBox="0 0 60 130"
      width={size}
      height={size * (130 / 60)}
      className="origin-top overflow-visible"
      aria-hidden="true"
    >
      {/* four panels of the diamond */}
      <path d="M30 2 L54 36 L30 36Z" fill={colors[0]} />
      <path d="M30 2 L6 36 L30 36Z" fill={colors[1]} />
      <path d="M6 36 L30 70 L30 36Z" fill={colors[2]} />
      <path d="M54 36 L30 70 L30 36Z" fill={colors[3]} />
      {/* spars */}
      <path d="M30 2 V70 M6 36 H54" stroke="#3a0f1e" strokeOpacity="0.55" strokeWidth="1" />
      {/* tail with bows */}
      <path
        d="M30 70 C22 82 38 92 30 104 C24 114 36 120 30 128"
        fill="none"
        stroke="#fff4d6"
        strokeOpacity="0.8"
        strokeWidth="1.4"
      />
      <path d="M26 88 L34 92 L34 88 L26 92Z" fill={colors[0]} />
      <path d="M26 108 L34 112 L34 108 L26 112Z" fill={colors[2]} />
    </svg>
  );
}

function Pigeon({ delay }: { delay: number }) {
  return (
    <svg
      width="30"
      height="14"
      viewBox="0 0 30 14"
      className="animate-wing"
      style={{ animationDelay: `${delay}s` }}
      aria-hidden="true"
    >
      <path d="M0 7 Q7 -1 15 7 Q23 -1 30 7 Q23 5 15 11 Q7 5 0 7Z" fill="#f4e6c0" fillOpacity="0.85" />
    </svg>
  );
}

export default function SkyLife() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Sun-ray mandala turning slowly behind the palace */}
      <div
        className="animate-sun-spin absolute left-1/2 top-[58%] h-[190vmax] w-[190vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.12]"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(255,205,130,0.9) 0deg 3deg, transparent 3deg 11deg)",
          WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 38%)",
          maskImage: "radial-gradient(circle, #000 0%, transparent 38%)",
        }}
      />

      {/* Kites: travel across, each bobbing on its own string */}
      {KITES.map((k, i) => (
        <div
          key={i}
          className="animate-kite-travel absolute left-0"
          style={{ top: k.top, animationDuration: `${k.dur}s`, animationDelay: `${k.delay}s` }}
        >
          <div className="animate-kite-bob" style={{ animationDuration: `${5 + (i % 3)}s`, animationDelay: `${-i * 1.7}s` }}>
            <Kite size={k.size} colors={k.colors} />
          </div>
        </div>
      ))}

      {/* Pigeon flock crossing the palace, right to left */}
      <div
        className="animate-flock-travel absolute left-0 top-[52%]"
        style={{ animationDuration: "52s", animationDelay: "-14s" }}
      >
        {FLOCK.map((b, i) => (
          <div
            key={i}
            className="absolute"
            style={{ left: b.x, top: b.y }}
          >
            <Pigeon delay={b.d} />
          </div>
        ))}
      </div>

      {/* Marigold petals drifting down */}
      {PETALS.map((p, i) => (
        <div
          key={`p${i}`}
          className="animate-petal-fall absolute top-0"
          style={{ left: `${p.x}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}
        >
          <div className="animate-petal-sway" style={{ animationDuration: `${4 + (i % 4)}s`, animationDelay: `${-i}s` }}>
            <div
              className="rounded-[65%_35%_65%_35%] bg-gradient-to-br from-[#ffd34d] to-[#f0791c]"
              style={{ width: p.size, height: p.size * 1.5, opacity: 0.85 }}
            />
          </div>
        </div>
      ))}

      {/* Embers lifting from the city */}
      {EMBERS.map((e, i) => (
        <span
          key={`e${i}`}
          className="animate-ember-rise absolute bottom-[8%] rounded-full bg-[#ffb35c] shadow-[0_0_8px_2px_rgba(255,170,80,0.7)]"
          style={
            {
              left: `${e.x}%`,
              width: e.s,
              height: e.s,
              animationDuration: `${e.dur}s`,
              animationDelay: `${e.delay}s`,
              "--dx": `${e.dx}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
