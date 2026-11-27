import AnimatedArtistWall from "./AnimatedArtistWall/AnimatedArtistWall";
import ArtistImage from "./ArtistImage";
import ArtistMusic from "./ArtistMusic";
import styles from "./ArtistSection.module.css";

const WAVE_HEIGHTS = [4, 12, 23, 15, 36, 56, 28, 44, 72, 51, 92, 63, 100, 75, 52];
const ART = "/assets/artists/navjot-ahuja";
const PHONE = "(max-width: 600px)";

function Waveform({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <div aria-hidden="true" className={styles.wave} data-mirrored={mirrored}>
      {WAVE_HEIGHTS.map((height, index) => (
        <span key={index} style={{ height: `${height}%` }} />
      ))}
    </div>
  );
}

export default function ArtistSection() {
  return (
    <section id="artists" className={styles.section} aria-labelledby="artist-heading">
      <AnimatedArtistWall />
      <div className={styles.content}>
        <div className={styles.sparkles} aria-hidden="true">
          {Array.from({ length: 8 }, (_, index) => <span key={index} />)}
        </div>
        <h2 id="artist-heading" className={styles.heading}>
          <span className={styles.artistLabel} aria-hidden="true">Artist</span>
          <ArtistImage
            pictureClassName={styles.headingArt}
            src={`${ART}/delivery/heading.webp`}
            alt="Artist: Navjot Ahuja"
            width={2121}
            height={741}
            fetchPriority="high"
            sources={[
              {
                media: PHONE,
                sizes: "(max-height: 650px) 33svh, (max-height: 820px) min(92vw, 44svh), min(92vw, 52svh)",
                files: [
                  { path: `${ART}/mobile/heading-384.avif`, width: 384 },
                  { path: `${ART}/mobile/heading-704.avif`, width: 704 },
                ],
              },
              {
                sizes: "480px",
                files: [
                  { path: `${ART}/delivery/heading-640.avif`, width: 640 },
                  { path: `${ART}/delivery/heading-1080.avif`, width: 1080 },
                ],
              },
            ]}
          />
        </h2>
        <div className={styles.stage}>
          <Waveform />
          <div className={styles.frame}>
            <ArtistImage
              src={`${ART}/performance.jpg`}
              alt="Navjot Ahuja singing and playing acoustic guitar under blue stage lights"
              width={1080}
              height={607}
              fetchPriority="high"
              sources={[
                {
                  media: PHONE,
                  sizes: "(max-height: 650px) 33svh, (max-height: 730px) min(92vw, 43svh), min(92vw, 55svh)",
                  files: [
                    { path: `${ART}/mobile/performance-432.avif`, width: 432 },
                    { path: `${ART}/mobile/performance-768.avif`, width: 768 },
                  ],
                },
                {
                  sizes: "(max-height: 660px) 37svh, (max-height: 820px) 46svh, min(660px, 60svh)",
                  files: [
                    { path: `${ART}/mobile/performance-768.avif`, width: 768 },
                    { path: `${ART}/delivery/performance-1080.avif`, width: 1080 },
                  ],
                },
              ]}
            />
          </div>
          <Waveform mirrored />
        </div>
        <ArtistMusic />
      </div>
    </section>
  );
}
