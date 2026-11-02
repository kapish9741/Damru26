// Uploads the site's images to Cloudinary and records each one in data/cloudinary-manifest.json.
// The app serves an image from Cloudinary only once it is in the manifest (lib/cloudinary.ts); anything else stays local.
// Safe to rerun: images already in the manifest are skipped, and uploads never overwrite an existing Cloudinary asset.
// Run from apps/web:  node scripts/upload-to-cloudinary.mjs   (reads .env.local; the API secret never leaves this script)
/* global process */
/* eslint-disable turbo/no-undeclared-env-vars -- a local Node script, not part of the app build */
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename, extname } from "node:path";

process.loadEnvFile(".env.local");
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const KEY = process.env.CLOUDINARY_API_KEY;
const SECRET = process.env.CLOUDINARY_API_SECRET;
if (!CLOUD || !KEY || !SECRET) throw new Error("Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env.local");

const AUTO = "f_auto,q_auto";

/** [path under /public, Cloudinary folder, delivery transformation]. Masks and SVGs are delivered untouched. */
const INVENTORY = [
  // logos
  ["/assets/Group 1.svg", "logos"],
  ["/assets/new_favicon-192.png", "logos"],
  ...["googlecloud", "apple", "adobe", "nestle", "redbull", "dominos", "pizzahut", "zerodha", "lapinoz", "abhibus", "coolberg", "fastnup", "kpmg", "krafton", "baskinrobbins", "plum", "ramada", "realme", "unstop"].map((n) => [`/sponsors/${n}.webp`, "logos/sponsors", AUTO]),
  ["/sponsors/haldirams.svg", "logos/sponsors"],
  // backgrounds
  ...["/assets/new_bg-fx.webp", "/assets/new_fg_plate-fx.webp", "/clouds2.png", "/assets/water_ripples.png", "/assets/water_ripples_fine.png", "/assets/events-book.webp", "/assets/events-card-bg.webp", "/assets/SUNSETFOOTER.webp", "/assets/sponsors_new_bg.webp", "/assets/image copy 4.webp", "/pinkcity-sun.webp"].map((p) => [p, "backgrounds", AUTO]),
  // masks (alpha must stay exact)
  ["/assets/cloud_mask_web.png", "masks"],
  ["/assets/river_mask.png", "masks"],
  ["/marqueefinal/corridor.webp", "masks"],
  ...["jaipur", "chhatri", "peacock", "elephant", "dancer", "camel"].map((id) => [`/pastgallery/masks/${id}.webp`, "masks/postcards"]),
  // event posters
  ...["sur darbar", "shabd sangram", "bandish breakouts", "one take solo dance", "take over group dance", "collition", "banjare", "kathputli", "shahi libas", "draven", "founders on the loose", "tinder for startups", "caffeine", "clone and conq", "bgmi", "real cricket", "eafc"].map((n) => [`/assets/events 2/${n}.png`, "posters", AUTO]),
  // gallery photos
  ...["Damru Day 2 Nov 30 2025 (2)", "Damru Day 2 Nov 30 2025 (15)", "Damru Fest 2.0 Nov 29 2025 (17)", "Damru Day 2 Nov 30 2025 (4)", "Damru Fest 2.0 Nov 29 2025 (12)"].map((n) => [`/pastglory/pastgalleryimages/${n}.webp`, "gallery/marquee", AUTO]),
  ...["Damru Fest 2.0 Nov 29 2025 (1)", "Damru Fest 2.0 Nov 29 2025 (19)_portrait", "Damru Day 2 Nov 30 2025", "Damru Day 2 Photo Nov 30 2025_portrait", "Damru Day 2 Photo Nov 30 2025 (2)", "Damru Day 2 Nov 30 2025 (3)", "Damru Day 2 Nov 30 2025 (10)", "Damru Day 2 Nov 30 2025 (2)", "Damru Day 2 Nov 30 2025 (12)", "Damru Fest 2.0 Nov 29 2025 (1)_portrait"].map((n) => [`/pastglory/pastgalleryimages/p/${n}.webp`, "gallery/postcards", AUTO]),
  // general artwork
  ...["/assets/loader-mascot.webp", "/assets/events.webp", "/assets/past_sponsors_heading.webp", "/pastglory/past.png", "/pastglory/Gallery.webp", "/marqueefinal/potladyfinal2-web.webp", "/pastgallery/potfinal.webp", "/assets/contact_us_door.webp", "/assets/contact_us_door_left.webp", "/assets/contact_us_door_right.webp"].map((p) => [p, "general", AUTO]),
  ...["jaipur", "chhatri", "peacock", "elephant", "dancer", "camel"].map((id) => [`/pastgallery/frames/${id}.webp`, "general/postcard-frames", AUTO]),
  ...[1, 2, 3, 4].flatMap((n) => [`/assets/puppet-${n}.webp`, `/assets/puppet-${n}-320.webp`]).map((p) => [p, "general/puppets", AUTO]),
  ...["base", "flames"].flatMap((k) => ["", "-512", "-768"].map((s) => `/assets/campfire_${k}${s}.webp`)).map((p) => [p, "general/campfire", AUTO]),
  // past glory corridor (knocking on the gallery door) and the /past-glory page
  ...Array.from({ length: 35 }, (_, i) => [`/assets/corridor/corridor-${String(i + 1).padStart(2, "0")}.webp`, "gallery/corridor", AUTO]),
  ["/pastglory/photo-frame.webp", "general", AUTO],
  ["/assets/corridor-logo-2024-v2.webp", "logos", AUTO],
  ["/assets/corridor-logo.webp", "logos", AUTO],
  ["/pastgallery/doorpage/pastgloryinsidedoorbg.svg", "backgrounds"],
];

const slug = (p) => basename(p, extname(p)).toLowerCase().replace(/[^a-z0-9_]+/g, "-").replace(/^-|-$/g, "");
const MANIFEST = "data/cloudinary-manifest.json";
const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));

const ids = new Map();
for (const [path, folder] of INVENTORY) {
  const id = `damru/${folder}/${slug(path)}`;
  if (ids.has(id) && ids.get(id) !== path) throw new Error(`public ID clash: ${id} (${ids.get(id)} and ${path})`);
  ids.set(id, path);
}

let uploaded = 0;
const failed = [];
for (const [path, folder, t] of INVENTORY) {
  if (manifest[path]) continue;
  const public_id = `damru/${folder}/${slug(path)}`;
  try {
    const params = { overwrite: "false", public_id, timestamp: String(Math.floor(Date.now() / 1000)) };
    const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
    const form = new FormData();
    for (const [k, v] of Object.entries(params)) form.append(k, v);
    form.append("api_key", KEY);
    form.append("signature", createHash("sha1").update(toSign + SECRET).digest("hex"));
    form.append("file", new Blob([await readFile(`public${path}`)]), basename(path));
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: form });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error?.message ?? res.statusText);
    // only switch the site over once the delivered image actually loads
    const check = await fetch(body.secure_url, { method: "HEAD" });
    if (!check.ok) throw new Error(`delivery check ${check.status}`);
    manifest[path] = { id: public_id, v: body.version, f: body.format, ...(t && { t }), w: body.width, h: body.height };
    uploaded++;
    console.log(`${body.existing ? "exists " : "uploaded"} ${path} -> ${public_id}`);
  } catch (e) {
    failed.push(path);
    console.error(`FAILED   ${path}: ${e.message}`);
  }
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
console.log(`\n${uploaded} new, ${Object.keys(manifest).length}/${INVENTORY.length} in manifest, ${failed.length} failed`);
if (failed.length) process.exitCode = 1;
