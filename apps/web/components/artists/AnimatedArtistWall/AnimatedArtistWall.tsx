"use client";

import { useEffect, useRef, useState } from "react";
import { ArtistPhotoColumn } from "./ArtistPhotoColumn";
import { columns } from "./artistPhotos";
import styles from "./AnimatedArtistWall.module.css";

type WallLayout = "phone" | "tablet" | "desktop";

export default function AnimatedArtistWall() {
  const wallRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<WallLayout | null>(null);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    // Match the tracks to the CSS layout before mounting images, so hidden tracks make no requests.
    const phone = window.matchMedia("(max-width: 700px)");
    const tablet = window.matchMedia("(max-width: 1050px)");
    const updateLayout = () => setLayout(phone.matches ? "phone" : tablet.matches ? "tablet" : "desktop");
    const reveal = () => {
      updateLayout();
      phone.addEventListener("change", updateLayout);
      tablet.addEventListener("change", updateLayout);
    };

    let frame = 0;
    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer?.disconnect();
        reveal();
      }, { rootMargin: "260px 0px" });
      observer.observe(wall);
    } else {
      frame = requestAnimationFrame(reveal);
    }

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      phone.removeEventListener("change", updateLayout);
      tablet.removeEventListener("change", updateLayout);
    };
  }, []);

  const visibleColumns = columns.filter(({ id }) => {
    if (layout === "phone") return id === "left" || id === "right";
    if (layout === "tablet") return id !== "right";
    return layout === "desktop";
  });

  return (
    <div ref={wallRef} className={styles.wall} aria-hidden="true">
      {layout && (
        <div className={styles.columns}>
          {visibleColumns.map((column) => <ArtistPhotoColumn key={column.id} config={column} />)}
        </div>
      )}
    </div>
  );
}
