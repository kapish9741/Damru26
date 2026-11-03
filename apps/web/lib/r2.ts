import manifest from "@/data/r2-manifest.json";

/** Public base URL of the R2 bucket (the r2.dev URL, or a custom domain such as https://assets.damrufest.in). */
const BASE = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/+$/, "");
type R2Object = { key: string; opt?: { key: string } };
const OBJECTS: Record<string, R2Object | undefined> = manifest;

/**
 * The R2 URL for a /public image that scripts/upload-to-r2.mjs has uploaded and verified, else `src` unchanged.
 * It is the image's delivery copy when scripts/optimize-r2.mjs has made one (same pixels, a content-hashed name that is
 * cached forever), otherwise the original object.
 * ponytail: without NEXT_PUBLIC_R2_PUBLIC_URL, or for an image not in the manifest, the site keeps serving its local copy.
 */
export function r2(src: string): string {
  const o = BASE ? OBJECTS[decodeURI(src)] : undefined;
  const key = o?.opt?.key ?? o?.key;
  return key ? `${BASE}/${key.split("/").map(encodeURIComponent).join("/")}` : src;
}
