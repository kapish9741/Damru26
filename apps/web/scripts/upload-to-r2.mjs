// Uploads the site's images (scripts/image-inventory.mjs) to the Cloudflare R2 bucket, byte for byte, and records each
// verified object in data/r2-manifest.json. lib/r2.ts builds public URLs from that manifest and R2_PUBLIC_URL.
// Safe to rerun: an object already in R2 with the same size is not uploaded again; every object is checked after upload.
// Run from apps/web:  node scripts/upload-to-r2.mjs   (reads .env.local; the R2 keys never leave this script)
/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local Node script, not part of the app build */
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readFile, stat, writeFile } from "node:fs/promises";
import { basename, extname } from "node:path";
import { INVENTORY } from "./image-inventory.mjs";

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

const TYPES = { ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg" };
// the same caching the site gave these files when they were served from /public (next.config.js)
const CACHE = "public, max-age=3600, stale-while-revalidate=86400";
// masks are not one of the spec's top-level folders, so they live under general/
const folderFor = (f) => (f.startsWith("masks") ? `general/${f}` : f);

const MANIFEST = "data/r2-manifest.json";
const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));

const head = (Key) =>
  s3.send(new HeadObjectCommand({ Bucket: R2_BUCKET_NAME, Key })).catch((e) => {
    if (e.$metadata?.httpStatusCode === 404) return null;
    throw e;
  });

const keys = new Map();
const plan = INVENTORY.map(([path, folder]) => {
  const key = `damru/${folderFor(folder)}/${basename(path)}`;
  if (keys.has(key)) throw new Error(`object key clash: ${key} (${keys.get(key)} and ${path})`);
  keys.set(key, path);
  return { path, key, type: TYPES[extname(path).toLowerCase()] };
});

let uploaded = 0;
let present = 0;
const failed = [];
for (const { path, key, type } of plan) {
  try {
    if (!type) throw new Error("unknown image type");
    const size = (await stat(`public${path}`)).size;
    let obj = await head(key);
    if (obj?.ContentLength === size) {
      present++;
    } else {
      const Body = await readFile(`public${path}`);
      for (let attempt = 1; ; attempt++) {
        try {
          await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, Body, ContentType: type, CacheControl: CACHE }));
          break;
        } catch (e) {
          if (attempt === 3) throw e;
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
      uploaded++;
      obj = await head(key);
    }
    // recorded only once R2 holds exactly the local file's bytes with the right type
    if (obj?.ContentLength !== size) throw new Error(`size check failed (${obj?.ContentLength} vs ${size})`);
    if (obj.ContentType !== type) throw new Error(`type check failed (${obj.ContentType})`);
    manifest[path] = { key, size, type };
  } catch (e) {
    delete manifest[path];
    failed.push(path);
    console.error(`FAILED ${path}: ${e.message}`);
  }
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`${uploaded} uploaded, ${present} already in R2, ${Object.keys(manifest).length}/${plan.length} verified, ${failed.length} failed`);
if (failed.length) process.exitCode = 1;
