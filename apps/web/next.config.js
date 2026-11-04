/* global process */
// the site's images are served from the Cloudflare R2 bucket (lib/r2.ts); next/image may optimize them from there
const R2_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // next/image (the hero clouds) serves AVIF where the browser takes it, WebP otherwise
    formats: ["image/avif", "image/webp"],
    remotePatterns: R2_URL ? [{ protocol: "https", hostname: new URL(R2_URL).hostname, pathname: "/damru/**" }] : [],
  },
  async redirects() {
    return [
      {
        source: "/past-glory",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // The site's own images, fonts and media in /public. Their names are not fingerprinted, so they are not cached
        // "forever": browsers reuse them for an hour, then keep showing the cached copy while quietly checking for a
        // newer one (up to a day). Anything under /map/ is left out on purpose, so the campus game keeps its defaults.
        source: "/:path((?!map/|_next/).*\\.(?:webp|png|jpg|jpeg|svg|avif|gif|ico|woff2?|otf|ttf|wav|mp3|mp4))",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
      {
        // Sponsor logos are versioned by folder (/sponsors/v2/, v3/, ...), which is their fingerprint: a changed logo
        // set gets a new folder and so a new URL, which makes it safe to cache these for a year. Never overwrite a file
        // in a versioned folder. Listed after the rule above on purpose: for the same header key, the last match wins.
        source: "/sponsors/:version(v\\d+)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
