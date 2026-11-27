import manifest from "@/data/r2-manifest.json";

/** Public base URL of the R2 bucket (the r2.dev URL, or a custom domain such as https://assets.damrufest.in). */
const BASE = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/+$/, "");
const ARTIST_PATH = "/assets/artists/navjot-ahuja/";
export const artistCDN = BASE || (process.env.NODE_ENV === "production" ? "https://assets.damrufest.in" : undefined);
type R2Object = { key: string; opt?: { key: string }; avif?: { key: string } };
const OBJECTS: Record<string, R2Object | undefined> = manifest;
const urlFor = (base: string, key: string) => `${base}/${key.split("/").map(encodeURIComponent).join("/")}`;

/**
 * The AVIF copy of an R2 image (scripts/avif-r2.mjs: about half the size, no visible difference), for a <picture>
 * <source type="image/avif">; undefined when there is none, and the image is then served as before.
 */
export function r2Avif(src: string): string | undefined {
  if (!BASE) return undefined;
  const key = OBJECTS[decodeURI(src)]?.avif?.key;
  return key ? urlFor(BASE, key) : undefined;
}

/** Add to an element styled with r2BgStyle (see globals.css). */
export const R2_AVIF_BG = "r2-avif-bg";

/**
 * A CSS background image from R2: the usual image inline, and, for browsers that take AVIF, its AVIF copy (picked in
 * globals.css through `.r2-avif-bg`, only where the browser understands image-set(... type()); others keep the image).
 */
export function r2BgStyle(src: string): Record<string, string> {
  const main = `url("${r2(src)}")`;
  const avif = r2Avif(src);
  return {
    backgroundImage: main,
    "--r2-avif-bg": avif ? `image-set(url("${avif}") type("image/avif"), ${main} type("image/webp"))` : main,
  };
}

/**
 * The R2 URL for a /public image that scripts/upload-to-r2.mjs has uploaded and verified, else `src` unchanged.
 * It is the image's delivery copy when scripts/optimize-r2.mjs has made one (same pixels, a content-hashed name that is
 * cached forever), otherwise the original object.
 * Artist images have a production CDN default. Other images use their local copies when no bucket URL is configured.
 */
export function r2(src: string): string {
  const base = src.startsWith(ARTIST_PATH) ? artistCDN : BASE;
  if (!base) return src;
  const o = OBJECTS[decodeURI(src)];
  const key = o?.opt?.key ?? o?.key;
  return key ? urlFor(base, key) : src;
}
