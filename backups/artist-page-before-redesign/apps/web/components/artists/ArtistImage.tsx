"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { r2 } from "@/lib/r2";

type ArtistSource = {
  media?: string;
  sizes?: string;
  files: readonly { path: string; width?: number }[];
};

type ArtistImageProps = Pick<ImageProps, "alt" | "width" | "height" | "fill" | "style" | "loading" | "fetchPriority" | "draggable"> & {
  src: string;
  sources: readonly ArtistSource[];
  pictureClassName?: string;
};

/** Use pre-encoded CDN files first, then the matching local files if a request fails. */
export default function ArtistImage({ src, sources, pictureClassName, ...image }: ArtistImageProps) {
  const [delivery, setDelivery] = useState<"cdn" | "local" | "original">("cdn");
  const resolve = delivery === "cdn" ? r2 : (path: string) => path;
  const imageSrc = resolve(src);
  const hasCDN = imageSrc !== src || sources.some(({ files }) => files.some(({ path }) => resolve(path) !== path));

  return (
    <picture className={pictureClassName}>
      {delivery !== "original" && sources.map(({ media, sizes, files }) => (
        <source
          key={media ?? "default"}
          media={media}
          type="image/avif"
          sizes={sizes}
          srcSet={files.map(({ path, width }) => `${resolve(path)}${width ? ` ${width}w` : ""}`).join(", ")}
        />
      ))}
      <Image
        {...image}
        src={imageSrc}
        unoptimized
        onError={delivery === "original" ? undefined : () => setDelivery(hasCDN ? "local" : "original")}
      />
    </picture>
  );
}
