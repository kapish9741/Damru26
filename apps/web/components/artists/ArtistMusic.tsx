import { Music2 } from "lucide-react";
import ArtistSongCarousel3D from "./ArtistSongCarousel3D";
import styles from "./ArtistSection.module.css";

const ARTWORK = "/assets/artists/navjot-ahuja";
const STREAM_SOURCE = "https://kworb.net/spotify/artist/7pVf872VEuJQBwiuRFSg4w_songs.html";
const COUNT_DATE = "2026-11-19";

// Spotify lifetime stream counts reported by Kworb on 2026-11-19.
const SONGS = [
  { title: "Tu Hi Hoon", cover: "tu-hi-hoon", streams: 2_341_583, track: "5jXJkm6vmIbtAvHD5QIsa4" },
  { title: "Rut", cover: "rut", streams: 1_376_661, track: "5uh7keTPmUsignN5Ic4xz3" },
  { title: "Khud Se Mohabbat", cover: "khud-se-mohabbat", streams: 889_683, track: "30dqoVyhA6BMfIkq8LM7Ig" },
  { title: "Khat", cover: "khat", streams: 273_674_800, track: "3gixnmepHSsyAuho34rprN" },
  { title: "Aankhein", cover: "aankhein", streams: 2_015_161, track: "0Y0qi12uVrC1aTvZ0edihf" },
  { title: "Intezaar", cover: "intezaar", streams: 430_772, track: "565ILtHtx2CG2RTM2m5kvF" },
  { title: "Bayaan", cover: "bayaan", streams: 4_643_824, track: "71y6sNnuFgaoUNeK1ns4bk" },
  { title: "Tum Jaana Chaho", cover: "sukoon", streams: 521_243, track: "4q788BTlvOfNkqsKoy2TsW" },
  { title: "Dhun", cover: "dhun", streams: 8_895_528, track: "1PYV3TA7E1elt9AFcQmOIZ" },
  { title: "Ye Waadiyan", cover: "ye-waadiyan", streams: 8_624_096, track: "04vlWhJFQtQ5mVrAm7T4zp" },
  { title: "Khwaish", cover: "khwaish", streams: 5_157_596, track: "5nk3YGeT6rhybEwlTynhbb" },
] as const;

export default function ArtistMusic() {
  return (
    <section className={styles.music} aria-labelledby="artist-songs-heading">
      <h3 id="artist-songs-heading" className={styles.musicHeading}>
        <Music2 aria-hidden="true" size={17} strokeWidth={1.6} />
        Songs
      </h3>
      <div className={styles.panel}>
        <ArtistSongCarousel3D songs={SONGS} artwork={ARTWORK} />
        <p className={styles.source}>
          <a href={STREAM_SOURCE}>Spotify streams</a>
          <span aria-hidden="true"> · </span>
          <time dateTime={COUNT_DATE}>19 Nov 2026</time>
        </p>
      </div>
    </section>
  );
}
