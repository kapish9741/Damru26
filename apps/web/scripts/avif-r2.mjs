// AVIF copies of the site's heaviest images, served to browsers that take AVIF (every other browser keeps the WebP).
// For each image below (already in data/r2-manifest.json, uploaded by scripts/upload-to-r2.mjs):
//  - it is encoded as AVIF at quality 70 (measured about 40 dB PSNR against the WebP: no visible difference) and kept
//    only if it is smaller;
//  - it goes to R2 under a content-hashed name next to the WebP (e.g. damru/backgrounds/new_bg-fx.1a2b3c4d.avif) with
//    Cache-Control: public, max-age=31536000, immutable, is checked after upload, and is recorded as the entry's `avif`.
// Nothing else is touched: the WebP objects and the files in /public stay exactly as they are. If an image is replaced,
// rerunning scripts/upload-to-r2.mjs resets its entry (the old AVIF is then no longer used); rerun this script after it.
// Safe to rerun: an object already in R2 with the same size is not uploaded again.
// Run from apps/web:  node scripts/avif-r2.mjs   (reads .env.local; the R2 keys never leave this script)
/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local Node script, not part of the app build */
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const IMAGES = [
  "/assets/new_bg-fx.webp",
  "/assets/new_fg_plate-fx.webp",
  "/assets/events-book.webp",
  "/assets/events-card-bg.webp",
  "/pinkcity-sun.webp",
];
const QUALITY = 70;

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
const TYPE = "image/avif";
const MANIFEST = "data/r2-manifest.json";
const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));

const head = (Key) =>
  s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET_NAME, Key })).catch((e) => {
    if (e.$metadata?.httpStatusCode === 404) return null;
    throw e;
  });

let uploaded = 0;
const failed = [];
for (const path of IMAGES) {
  const entry = manifest[path];
  try {
    if (!entry) throw new Error("not in the manifest (run scripts/upload-to-r2.mjs first)");
    const original = await readFile(`public${path}`);
    if (original.length !== entry.size) throw new Error("local file differs from the uploaded original");
    const body = await sharp(original).avif({ quality: QUALITY, effort: 6 }).toBuffer();
    const meta = await sharp(body).metadata();
    const src = await sharp(original).metadata();
    if (meta.width !== src.width || meta.height !== src.height) throw new Error("AVIF size differs from the original");
    if (body.length >= (entry.opt?.size ?? entry.size)) {
      delete entry.avif;
      console.log(`kept WebP ${path} (AVIF not smaller)`);
      continue;
    }
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 8);
    const key = entry.key.replace(/\.[^./]+$/, `.${hash}.avif`);
    const obj = await head(key);
    if (obj?.ContentLength !== body.length) {
      for (let attempt = 1; ; attempt++) {
        try {
          await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, Body: body, ContentType: TYPE, CacheControl: IMMUTABLE }));
          break;
        } catch (e) {
          if (attempt === 3) throw e;
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
      uploaded++;
    }
    const check = await head(key);
    if (check?.ContentLength !== body.length || check.ContentType !== TYPE || check.CacheControl !== IMMUTABLE) {
      throw new Error("upload check failed");
    }
    entry.avif = { key, size: body.length, type: TYPE };
    console.log(`${path}: ${(original.length / 1024).toFixed(0)}KB WebP -> ${(body.length / 1024).toFixed(0)}KB AVIF`);
  } catch (e) {
    if (entry) delete entry.avif;
    failed.push(path);
    console.error(`FAILED ${path}: ${e.message}`);
  }
}
await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${uploaded} uploaded, ${failed.length} failed`);
if (failed.length) process.exitCode = 1;
