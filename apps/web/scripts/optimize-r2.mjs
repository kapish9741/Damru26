// Makes the site's R2 images as light as they can be without changing a single pixel, and cacheable forever.
// For every image in data/r2-manifest.json (uploaded by scripts/upload-to-r2.mjs):
//  - a PNG is re-encoded as lossless WebP, and kept only if it is smaller AND decodes to exactly the same pixels
//    (every RGBA value compared; masks keep their exact alpha);
//  - anything else (WebP, SVG) keeps its exact bytes: re-compressing it would lose quality;
//  - the delivered file goes to R2 under a content-hashed name (e.g. damru/posters/sur darbar.1a2b3c4d.webp) with
//    Cache-Control: public, max-age=31536000, immutable, and is recorded as the entry's `opt` in the manifest.
// Nothing is resized, nothing is deleted: the original objects stay in R2 and in /public as they are.
// Safe to rerun: an object already in R2 with the same size is not uploaded again.
// Run from apps/web:  node scripts/optimize-r2.mjs   (reads .env.local; the R2 keys never leave this script)
/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local Node script, not part of the app build */
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { extname } from "node:path";
import sharp from "sharp";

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
const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));

const head = (Key) =>
  s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET_NAME, Key })).catch((e) => {
    if (e.$metadata?.httpStatusCode === 404) return null;
    throw e;
  });

/** decoded RGBA pixels, for an exact comparison */
const pixels = (buf) => sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

let converted = 0;
let kept = 0;
let uploaded = 0;
let before = 0;
let after = 0;
const failed = [];
for (const [path, entry] of Object.entries(manifest)) {
  try {
    const original = await readFile(`public${path}`);
    if (original.length !== entry.size) throw new Error("local file differs from the uploaded original");
    let body = original;
    let type = entry.type;
    let ext = extname(path);
    if (type === "image/png") {
      const webp = await sharp(original).webp({ lossless: true, effort: 6, exact: true }).toBuffer();
      if (webp.length < original.length) {
        const [a, b] = await Promise.all([pixels(original), pixels(webp)]);
        const same = a.info.width === b.info.width && a.info.height === b.info.height && a.data.equals(b.data);
        if (same) {
          body = webp;
          type = "image/webp";
          ext = ".webp";
        }
      }
    }
    body === original ? kept++ : converted++;
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 8);
    const key = entry.key.replace(/\.[^./]+$/, `.${hash}${ext}`);
    const obj = await head(key);
    if (obj?.ContentLength !== body.length) {
      for (let attempt = 1; ; attempt++) {
        try {
          await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, Body: body, ContentType: type, CacheControl: IMMUTABLE }));
          break;
        } catch (e) {
          if (attempt === 3) throw e;
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
      uploaded++;
      const check = await head(key);
      if (check?.ContentLength !== body.length || check.ContentType !== type || check.CacheControl !== IMMUTABLE) {
        throw new Error("upload check failed");
      }
    }
    manifest[path] = { ...entry, opt: { key, size: body.length, type } };
    before += original.length;
    after += body.length;
  } catch (e) {
    delete manifest[path]?.opt;
    failed.push(path);
    console.error(`FAILED ${path}: ${e.message}`);
  }
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `${converted} PNGs now lossless WebP (pixel-identical), ${kept} kept byte for byte, ${uploaded} uploaded, ${failed.length} failed`,
);
console.log(`delivered bytes: ${(before / 1048576).toFixed(2)} MB -> ${(after / 1048576).toFixed(2)} MB`);
if (failed.length) process.exitCode = 1;
