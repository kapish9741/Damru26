import styles from "./PastGallery.module.css";
import type { CSSVars } from "./cssVars";

export default function Sparkle({ style }: { style?: CSSVars }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={styles.sparkle} style={style}>
      <path d="M12 0C12 7.2 16.8 12 24 12C16.8 12 12 16.8 12 24C12 16.8 7.2 12 0 12C7.2 12 12 7.2 12 0Z" />
    </svg>
  );
}
