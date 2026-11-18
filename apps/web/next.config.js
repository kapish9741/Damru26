/* global process */
// the site's images are served from the Cloudflare R2 bucket (lib/r2.ts); next/image may optimize them from there
const R2_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    // next/image (the hero clouds) serves AVIF where the browser takes it, WebP otherwise
    formats: ["image/avif", "image/webp"],
    // the default list ends at 3840, which next/image also uses as every image's src fallback; no image on the site is
    // wider than ~2170px, so the largest width offered is 2048
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    remotePatterns: R2_URL ? [{ protocol: "https", hostname: new URL(R2_URL).hostname, pathname: "/damru/**" }] : [],
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/map",
          destination: "/campus-map",
        },
        {
          source: "/map/:path*",
          destination: "/campus-map/:path*",
        },
      ],
    };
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
        // Security headers on every response. No script-src policy on purpose: the page relies on inline scripts (the
        // loader, the game's mode script, Next's own) and Google Analytics, so a script CSP needs nonces first.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }, // the campus game's frame is same-origin
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self' https://*.cashfree.com" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), fullscreen=(self), gamepad=(self), autoplay=(self)",
          },
        ],
      },
      {
        // The site's own images, fonts and media in /public. Their names are not fingerprinted, so they are not cached
        // "forever": browsers reuse them for an hour, then keep showing the cached copy while quietly checking for a
        // newer one (up to a day). The campus game under /map/ has its own rules below.
        source: "/:path((?!map/|_next/).*\\.(?:webp|png|jpg|jpeg|svg|avif|gif|ico|woff2?|otf|ttf|wav|mp3|mp4))",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
      {
        // the campus game's textures, models, sounds and stylesheet: the same hour + a day as above, so a second visit
        // does not re-check ~40 files one by one (its index.html keeps the default and is always re-checked)
        source: "/map/:path((?:assets|css)/.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
      {
        // the game's code bundle is always asked for as game.js?v=<content hash> (scripts/build-map.mjs), so a new
        // version has a new URL and this one can be kept for good
        source: "/map/js/game.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The About page's team photos, versioned by folder like the sponsor logos below (/pics/v1/, v2/, ...): a
        // changed photo set gets a new folder, so these are cached for a year. Never overwrite a file in a versioned folder.
        source: "/pics/:version(v\\d+)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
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
