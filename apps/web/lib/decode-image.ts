/**
 * Resolves once the browser has fetched AND decoded the image, so painting it can't stall a scroll frame or flash the
 * page's base colour; resolves anyway (never rejects) when the image fails, so a fade that waits on it still happens
 * with whatever the placeholder colour is. Results are cached per URL.
 */
const done = new Map<string, Promise<void>>();

export function decodeImage(url: string): Promise<void> {
  let p = done.get(url);
  if (!p) {
    p = new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      // a decode can stall (nothing is being rendered, e.g. a background tab): never leave a fade waiting on it for good
      window.setTimeout(resolve, 4000);
      (img.decode ? img.decode() : new Promise<void>((r) => (img.onload = () => r()))).then(
        () => resolve(),
        () => resolve(),
      );
    });
    done.set(url, p);
  }
  return p;
}
