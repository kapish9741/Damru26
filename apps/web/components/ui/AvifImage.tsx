import { r2 } from "@/lib/r2";
import { avifOf } from "@/lib/avif";
import type { ComponentProps } from "react";

/**
 * An <img> of a /public WebP that also has an AVIF copy: the browser takes the AVIF when it can and the WebP (from R2 as
 * before) otherwise. The <picture> is `display: contents`, so the <img> keeps the layout its parent gave it.
 */
export default function AvifImage({ src, alt = "", ...rest }: Omit<ComponentProps<"img">, "src"> & { src?: string }) {
  const avif = src ? avifOf(src) : undefined;
  /* eslint-disable @next/next/no-img-element */
  if (!src || !avif) return <img src={src ? r2(src) : undefined} alt={alt} {...rest} />;
  return (
    <picture className="contents">
      <source srcSet={avif} type="image/avif" />
      <img src={r2(src)} alt={alt} {...rest} />
    </picture>
  );
}
