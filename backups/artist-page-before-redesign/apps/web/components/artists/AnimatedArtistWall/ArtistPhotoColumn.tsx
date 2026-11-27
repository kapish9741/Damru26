import type { CSSProperties } from "react";
import ArtistImage from "../ArtistImage";
import { photos, type PhotoId, type TrackConfig } from "./artistPhotos";
import styles from "./AnimatedArtistWall.module.css";

const RESPONSIVE_ASSETS = "/assets/artists/navjot-ahuja/wall/responsive";
const SIZES = "(max-width: 432px) calc(50vw + 0.5rem), (max-width: 700px) 14rem, (max-width: 1050px) 15.5rem, 18rem";

function ArtistPhotoCard({ photo, height, eager }: { photo: PhotoId; height: number; eager: boolean }) {
  const entry = photos[photo];
  const { src, position } = entry;
  const stem = src.slice(src.lastIndexOf("/") + 1, src.lastIndexOf("."));
  const largeWidth = "largeWidth" in entry ? entry.largeWidth : 480;
  const small = `${RESPONSIVE_ASSETS}/${stem}-288.avif`;
  const large = `${RESPONSIVE_ASSETS}/${stem}-${largeWidth}.avif`;
  return (
    <div className={styles.card} style={{ "--photo-scale": height } as CSSProperties}>
      <ArtistImage
        src={src}
        alt=""
        fill
        loading={eager ? "eager" : "lazy"}
        fetchPriority="low"
        style={{ objectPosition: position }}
        draggable={false}
        sources={[
          // Background cards are at most 224px wide on phones.
          { media: "(max-width: 600px)", files: [{ path: small }] },
          { sizes: SIZES, files: [{ path: small, width: 288 }, { path: large, width: largeWidth }] },
        ]}
      />
    </div>
  );
}

export function ArtistPhotoColumn({ config }: { config: TrackConfig }) {
  const { id, direction, duration, gap, offset, cards } = config;
  const properties = {
    "--track-duration": `${duration}s`,
    "--track-delay": `${-(duration * offset)}s`,
    "--track-gap": `${gap}px`,
    "--still-offset": `${-Math.round(offset * 100)}px`,
  } as CSSProperties;

  return (
    <div className={styles.column} data-column={id} style={properties}>
      <div className={styles.track} data-direction={direction}>
        {[false, true].map((repeat) => (
          <div key={String(repeat)} className={styles.sequence} data-repeat={repeat}>
            {cards.map(([photo, height]) => (
              <ArtistPhotoCard key={photo} photo={photo} height={height} eager={!repeat} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
