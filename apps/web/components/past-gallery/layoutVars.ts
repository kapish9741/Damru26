import type { Box } from "@/data/pastGallery";
import type { CSSVars } from "./cssVars";

/** Canvas placement of an element: its centre (--x, --y) and width (--w) in canvas units. */
export function boxVars(box: Box): CSSVars {
  return { "--x": box.x, "--y": box.y, "--w": box.w };
}
