// The Contact page's artwork (public/assets/image copy 6.png, 1671x941 PNG, 2.5 MB), made light and put in R2:
//  - public/assets/contact-page-bg.webp: a WebP copy (quality 80), the local fallback and the image for browsers without AVIF;
//  - an AVIF copy (quality 62, the heaviest effort): about 4% of the PNG, no visible difference on this flat artwork.
// Both go to R2 under content-hashed names with Cache-Control: public, max-age=31536000, immutable, are checked after
// upload, and are recorded in data/r2-manifest.json (the WebP as the entry, the AVIF as its `avif`), where lib/r2.ts
// reads them. Only this one manifest entry is written; the PNG, the other images and the other entries stay as they are.
// Safe to rerun: an object already in R2 with the same size is not uploaded again.
// Run from apps/web:  node scripts/contact-bg-r2.mjs   (reads .env.local; the R2 keys never leave this script)
/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local Node script, not part of the app build */
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "public/assets/image copy 6.png";
const PATH = "/assets/contact-page-bg.webp";
const KEY = "damru/backgrounds/contact-page-bg.webp";

process.loadEnvFile(".env.local");
const { CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
if (!CLOUDFLARE_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
  throw new Error("Set CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME in .env.local");
}
const s3 = new S3Client({
  region: "auto",
  endpoint: `https://${CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});
const IMMUTABLE = "public, max-age=31536000, immutable";
const MANIFEST = "data/r2-manifest.json";

const head = (Key) =>
  s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET_NAME, Key })).catch((e) => {
    if (e.$metadata?.httpStatusCode === 404) return null;
    throw e;
  });

/** Uploads `body` (unless R2 already holds it) and checks what R2 reports back. */
async function put(Key, body, type, cache) {
  const obj = await head(Key);
  if (obj?.ContentLength !== body.length) {
    for (let attempt = 1; ; attempt++) {
      try {
        await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key, Body: body, ContentType: type, CacheControl: cache }));
        break;
      } catch (e) {
        if (attempt === 3) throw e;
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
    }
  }
  const check = await head(Key);
  if (check?.ContentLength !== body.length || check.ContentType !== type || check.CacheControl !== cache) {
    throw new Error(`upload check failed for ${Key}`);
  }
}

const source = await readFile(SOURCE);
const { width, height } = await sharp(source).metadata();
const webp = await sharp(source).webp({ quality: 80, effort: 6 }).toBuffer();
const avif = await sharp(source).avif({ quality: 62, effort: 9, chromaSubsampling: "4:2:0" }).toBuffer();
for (const [name, body] of [["WebP", webp], ["AVIF", avif]]) {
  const m = await sharp(body).metadata();
  if (m.width !== width || m.height !== height) throw new Error(`${name} size differs from the PNG`);
}
await writeFile(`public${PATH}`, webp);

const hashed = (body, ext) => KEY.replace(/\.[^./]+$/, `.${createHash("sha256").update(body).digest("hex").slice(0, 8)}${ext}`);
const optKey = hashed(webp, ".webp");
const avifKey = hashed(avif, ".avif");
await put(KEY, webp, "image/webp", "public, max-age=3600, stale-while-revalidate=86400");
await put(optKey, webp, "image/webp", IMMUTABLE);
await put(avifKey, avif, "image/avif", IMMUTABLE);

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));
manifest[PATH] = {
  key: KEY,
  size: webp.length,
  type: "image/webp",
  opt: { key: optKey, size: webp.length, type: "image/webp" },
  avif: { key: avifKey, size: avif.length, type: "image/avif" },
};
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${width}x${height}: PNG ${(source.length / 1024).toFixed(0)}KB -> WebP ${(webp.length / 1024).toFixed(0)}KB, AVIF ${(avif.length / 1024).toFixed(0)}KB`);
console.log(`R2: ${avifKey}`);
