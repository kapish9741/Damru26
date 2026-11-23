import Image from "next/image";
import { Caveat } from "next/font/google";
import ArtistImage from "./ArtistImage";
import ArtistMusic from "./ArtistMusic";
import styles from "./ArtistSection.module.css";

const WAVE_HEIGHTS = [
  8, 11, 14, 20, 34, 48, 62, 50, 69, 78, 88, 100, 94, 79, 65,
  48, 35, 22, 17, 20, 30, 47, 72, 90, 82, 61, 38, 20, 10,
];
const ART = "/assets/artists/navjot-ahuja";
const signature = Caveat({ subsets: ["latin"], weight: "500", display: "swap", preload: false });

function Waveform({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <div aria-hidden="true" className={styles.wave} data-mirrored={mirrored}>
      {WAVE_HEIGHTS.map((height, index) => (
        <span key={index} style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}

function NamePanel({ surname = false }: { surname?: boolean }) {
  return (
    <div className={styles.namePanel} data-surname={surname || undefined} aria-hidden="true">
      <ArtistImage
        pictureClassName={styles.nameArt}
        src={`${ART}/delivery/heading.webp`}
        alt=""
        width={2121}
        height={741}
        fetchPriority="high"
        sources={[
          {
            sizes: "(max-width: 720px) 96vw, 820px",
            files: [
              { path: `${ART}/delivery/heading-640.avif`, width: 640 },
              { path: `${ART}/delivery/heading-1080.avif`, width: 1080 },
            ],
          },
        ]}
      />
      <Waveform mirrored={surname} />
    </div>
  );
}

function StageNote({ artwork, alt, height }: {
  artwork: "singer-cassette" | "stories-record";
  alt: string;
  height: number;
}) {
  return (
    <picture className={styles.stageNote} data-artwork={artwork}>
      <source media="(max-width: 720px)" srcSet={`${ART}/delivery/${artwork}-208.webp`} />
      <Image src={`${ART}/delivery/${artwork}-640.webp`} alt={alt} width={640} height={height} draggable={false} unoptimized />
    </picture>
  );
}

export default function ArtistSection() {
  return (
    <section id="artists" className={styles.section} aria-labelledby="artist-heading">
      <ArtistImage
        pictureClassName={styles.backdrop}
        src={`${ART}/delivery/heritage-backdrop.webp`}
        alt=""
        width={1672}
        height={941}
        draggable={false}
        sources={[{ files: [{ path: `${ART}/delivery/heritage-backdrop.avif` }] }]}
      />
      <div className={styles.lighting} aria-hidden="true">
        <div className={styles.spotlight}>
          <span className={styles.beam} />
          <span className={styles.lens} />
        </div>
        <div className={styles.spotlight} data-mirrored>
          <span className={styles.beam} />
          <span className={styles.lens} />
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.sparkles} aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
        </div>
        <p className={styles.artistLabel}>Artist</p>
        <h2 id="artist-heading" className="sr-only">Navjot Ahuja</h2>
        <div className={styles.stage}>
          <NamePanel />
          <div className={styles.frame}>
            <ArtistImage
              src={`${ART}/image%20copy.png`}
              alt="Black-and-white portrait of Navjot Ahuja in a white shirt with a jacket over his shoulder"
              width={408}
              height={490}
              fetchPriority="high"
              sources={[{ files: [{ path: `${ART}/delivery/white-shirt-portrait.avif` }] }]}
            />
            <span className={`${styles.signature} ${signature.className}`} aria-hidden="true">Navjot Ahuja</span>
          </div>
          <NamePanel surname />
          <StageNote artwork="singer-cassette" alt="Singer, songwriter, performer" height={439} />
          <StageNote artwork="stories-record" alt="Stories in Songs" height={416} />
        </div>
        <ArtistMusic />
      </div>
    </section>
  );
}
