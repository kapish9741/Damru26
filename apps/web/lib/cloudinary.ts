import manifest from "@/data/cloudinary-manifest.json";

type Asset = { id: string; v: number; f: string; t?: string };

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const ASSETS: Record<string, Asset | undefined> = manifest;

const asset = (src: string) => (CLOUD ? ASSETS[decodeURI(src)] : undefined);

/**
 * The Cloudinary URL for a /public image that scripts/upload-to-cloudinary.mjs has uploaded, else `src` unchanged.
 * ponytail: without the cloud name set, or for an image not in the manifest, the site keeps serving its local copy.
 */
export function cld(src: string): string {
  const a = asset(src);
  return a ? `https://res.cloudinary.com/${CLOUD}/image/upload/${a.t ? `${a.t}/` : ""}v${a.v}/${a.id}.${a.f}` : src;
}

/** The Cloudinary public ID of an uploaded /public image, for CldImage. */
export const cldId = (src: string) => asset(src)?.id;
