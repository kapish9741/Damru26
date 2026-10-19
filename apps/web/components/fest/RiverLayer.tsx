"use client";

import React from "react";

export default function RiverLayer() {
  return (
    <div
      className="absolute inset-0 z-[7] pointer-events-none select-none overflow-hidden"
      style={{
        maskImage: "url('/assets/river_mask.png')",
        WebkitMaskImage: "url('/assets/river_mask.png')",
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
        {/* Layer 1: Primary gentle surface ripples drifting horizontally (warm amber glow, soft-light) */}
        <div className="absolute inset-0 w-[200%] h-full flex flex-nowrap animate-river-flow mix-blend-overlay opacity-55">
          <div
            className="w-1/2 h-full flex-shrink-0"
            style={{
              backgroundImage: "url('/assets/water_ripples.png')",
              backgroundRepeat: "repeat-x",
              backgroundSize: "440px 100%",
            }}
          />
          <div
            className="w-1/2 h-full flex-shrink-0"
            style={{
              backgroundImage: "url('/assets/water_ripples.png')",
              backgroundRepeat: "repeat-x",
              backgroundSize: "440px 100%",
            }}
          />
        </div>

        {/* Layer 2: Secondary subtle fine ripple shimmer drifting counter-current (soft-light, zero whiteness) */}
        <div className="absolute inset-0 w-[200%] h-full flex flex-nowrap animate-river-flow-slow mix-blend-soft-light opacity-40 animate-river-glimmer">
          <div
            className="w-1/2 h-full flex-shrink-0"
            style={{
              backgroundImage: "url('/assets/water_ripples_fine.png')",
              backgroundRepeat: "repeat-x",
              backgroundSize: "320px 100%",
            }}
          />
          <div
            className="w-1/2 h-full flex-shrink-0"
            style={{
              backgroundImage: "url('/assets/water_ripples_fine.png')",
              backgroundRepeat: "repeat-x",
              backgroundSize: "320px 100%",
            }}
          />
        </div>
      </div>
    </div>
  );
}
