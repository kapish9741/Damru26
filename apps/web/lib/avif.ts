import { r2 } from "@/lib/r2";

/**
 * AVIF copies (public/avif/, same pixels and size at about half the bytes) of the biggest backdrops. The WebP stays the
 * fallback: <picture> and CSS image-set() give a browser without AVIF the WebP exactly as before.
 */
const AVIF: Record<string, string> = {
  "/assets/new_bg-fx.webp": "/avif/new_bg-fx.avif",
  "/assets/new_fg_plate-fx.webp": "/avif/new_fg_plate-fx.avif",
  "/assets/events-card-bg.webp": "/avif/events-card-bg.avif",
  "/assets/SUNSETFOOTER.webp": "/avif/SUNSETFOOTER.avif",
  "/marqueefinal/potladyfinal2-web.webp": "/avif/potladyfinal2-web.avif",
  "/pastgallery/frames/jaipur.webp": "/avif/frames/jaipur.avif",
  "/pastgallery/frames/chhatri.webp": "/avif/frames/chhatri.avif",
  "/pastgallery/frames/peacock.webp": "/avif/frames/peacock.avif",
  "/pastgallery/frames/elephant.webp": "/avif/frames/elephant.avif",
  "/pastgallery/frames/dancer.webp": "/avif/frames/dancer.avif",
  "/pastgallery/frames/camel.webp": "/avif/frames/camel.avif",
};

export const avifOf = (webpSrc: string): string | undefined => AVIF[webpSrc];

/** The browser can choose by type (image-set / <picture>), so it takes the AVIF. Client-side only. */
export const avifSupported = (): boolean =>
  typeof CSS !== "undefined" && CSS.supports("background-image", 'image-set(url("a.avif") type("image/avif"))');

/** The file a CSS image-set(avif, webp) backdrop will load in this browser, so a preload warms the same file. */
export function backdropUrl(webpSrc: string): string {
  const avif = AVIF[webpSrc];
  return avif && avifSupported() ? avif : r2(webpSrc);
}
