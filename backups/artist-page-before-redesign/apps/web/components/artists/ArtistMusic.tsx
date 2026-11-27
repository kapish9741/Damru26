import { ExternalLink, Music2 } from "lucide-react";
import ArtistImage from "./ArtistImage";
import styles from "./ArtistSection.module.css";

const ARTWORK = "/assets/artists/navjot-ahuja";
const STREAM_SOURCE = "https://kworb.net/spotify/artist/7pVf872VEuJQBwiuRFSg4w_songs.html";
const COUNT_DATE = "2026-11-19";
const streamCount = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const fullCount = new Intl.NumberFormat("en");

// Spotify lifetime stream counts reported by Kworb on 2026-11-19.
const SONGS = [
  { title: "Khat", cover: "khat", streams: 273_674_800, track: "3gixnmepHSsyAuho34rprN" },
  { title: "Aankhein", cover: "aankhein", streams: 2_015_161, track: "0Y0qi12uVrC1aTvZ0edihf" },
  { title: "Intezaar", cover: "intezaar", streams: 430_772, track: "565ILtHtx2CG2RTM2m5kvF" },
  { title: "Bayaan", cover: "bayaan", streams: 4_643_824, track: "71y6sNnuFgaoUNeK1ns4bk" },
  { title: "Tum Jaana Chaho", cover: "sukoon", streams: 521_243, track: "4q788BTlvOfNkqsKoy2TsW" },
];

export default function ArtistMusic() {
  return (
    <section className={styles.music} aria-labelledby="artist-songs-heading">
      <h3 id="artist-songs-heading" className={styles.musicHeading}>
        <Music2 aria-hidden="true" size={17} strokeWidth={1.6} />
        Songs
      </h3>
      <div className={styles.panel}>
        <ul className={styles.collection}>
          {SONGS.map(({ title, cover, streams, track }) => (
            <li key={track}>
              <a href={`https://open.spotify.com/track/${track}`} className={styles.release}>
                <span className={styles.releaseCover}>
                  <ArtistImage
                    src={`${ARTWORK}/${cover}.webp`}
                    alt=""
                    width={448}
                    height={448}
                    sources={[
                      {
                        sizes: "(max-width: 600px) min(100px, 12svh), 136px",
                        files: [
                          { path: `${ARTWORK}/delivery/${cover}-256.avif`, width: 256 },
                          { path: `${ARTWORK}/delivery/${cover}-384.avif`, width: 384 },
                        ],
                      },
                    ]}
                  />
                </span>
                <span className={styles.releaseCaption}>
                  <span>
                    <span className={styles.trackTitle}>{title}</span>
                    <span className={styles.streams}>
                      <span aria-hidden="true">{streamCount.format(streams)} streams</span>
                      <span className="sr-only">{fullCount.format(streams)} Spotify streams</span>
                    </span>
                  </span>
                  <ExternalLink aria-hidden="true" size={14} strokeWidth={1.5} />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className={styles.source}>
          <a href={STREAM_SOURCE}>Spotify streams</a>
          <span aria-hidden="true"> · </span>
          <time dateTime={COUNT_DATE}>19 Nov 2026</time>
        </p>
      </div>
    </section>
  );
}
