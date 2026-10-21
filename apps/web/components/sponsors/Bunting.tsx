import styles from "./SponsorsSection.module.css";

const FLAGS = 15;
const COLORS = ["#d9634a", "#f2a35e", "#fbe3b5", "#8c2a1a"];

/**
 * Festival bunting strung along the bottom edge of the sponsors section. The garland sags in a curve and
 * every pennant swings on its own, so the edge reads as part of the fair rather than a hard cut.
 * Coordinates: the string is a quadratic curve through (0,0), (50,40), (100,0) in a 100 x 40 box.
 */
export default function Bunting() {
  return (
    <div className={styles.bunting} aria-hidden="true">
      <svg className={styles.buntingLine} viewBox="0 0 100 40" preserveAspectRatio="none">
        <path d="M0 0 Q50 40 100 0" />
      </svg>
      {Array.from({ length: FLAGS }, (_, i) => {
        const t = (i + 0.5) / FLAGS;
        const sagY = 2 * t * (1 - t) * 40; // y of the curve at t, in viewBox units
        return (
          <span
            key={i}
            className={styles.flag}
            style={{
              left: `${t * 100}%`,
              top: `${sagY * 1.1}px`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${-(i * 0.37) % 3.4}s`,
            }}
          />
        );
      })}
    </div>
  );
}
