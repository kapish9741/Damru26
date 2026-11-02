"use client";

import { cld } from "@/lib/cloudinary";
import React from "react";

export default function RiverLayer() {
  return (
    <div
      className="absolute inset-0 z-[7] pointer-events-none select-none overflow-hidden"
      style={{
        maskImage: `url('${cld("/assets/river_mask.png")}')`,
        WebkitMaskImage: `url('${cld("/assets/river_mask.png")}')`,
        maskSize: "cover",
        WebkitMaskSize: "cover",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    >
      {/* Subtle flowing water surface ripples - strictly inside water band, natural amber-gold palette */}
      <div className="absolute top-[73.2%] left-0 w-full h-[9.2%] overflow-hidden pointer-events-none">
        {/* Layer 1: Primary gentle surface ripples drifting horizontally (warm amber glow, single seamless continuous strip, zero seams) */}
        <div
          className="absolute top-0 left-0 w-[calc(100%+640px)] h-full animate-river-flow mix-blend-overlay opacity-80 pointer-events-none"
          style={{
            backgroundImage: `url('${cld("/assets/water_ripples.png")}')`,
            backgroundRepeat: "repeat-x",
            backgroundSize: "640px 100%",
          }}
        />

        {/* Layer 2: Secondary fine ripple shimmer drifting counter-current (warm golden shimmer, zero whiteness, zero seams) */}
        <div
          className="absolute top-0 left-0 w-[calc(100%+640px)] h-full animate-river-flow-slow mix-blend-soft-light opacity-55 animate-river-glimmer pointer-events-none"
          style={{
            backgroundImage: `url('${cld("/assets/water_ripples_fine.png")}')`,
            backgroundRepeat: "repeat-x",
            backgroundSize: "640px 100%",
          }}
        />
      </div>
    </div>
  );
}
