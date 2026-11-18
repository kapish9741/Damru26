"use client";

import Image from "next/image";
import { r2 } from "@/lib/r2";

export default function CloudsLayerWeb() {
  return (
    <div
      className="absolute inset-0 z-[5] pointer-events-none select-none overflow-hidden"
      style={{
        maskImage: `url('${r2("/assets/cloud_mask_web.png")}')`,
        WebkitMaskImage: `url('${r2("/assets/cloud_mask_web.png")}')`,
        maskSize: "cover",
        WebkitMaskSize: "cover",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    >
      {/* Drifting Clouds moving smoothly Left-to-Right across the empty sunset sky */}
      <div className="absolute top-[max(64px,7.5vh)] sm:top-[max(56px,5vh)] md:top-0 left-0 w-[200vw] h-[38vh] sm:h-[46vh] md:h-[55vh] flex flex-nowrap animate-cloud-drift-right opacity-90 filter drop-shadow-[0_4px_16px_rgba(180,40,30,0.2)]">
        {/* Set A */}
        <div className="relative w-[100vw] h-full flex-shrink-0">
          <Image
            src={r2("/clouds2.webp")}
            alt=""
            fill
            sizes="100vw"
            // the clouds are the page's largest paint (LCP), so they load at once instead of lazily
            loading="eager"
            fetchPriority="high"
            className="object-contain object-top"
            draggable={false}
          />
        </div>

        {/* Set B (Exact duplicate for seamless looping) */}
        <div className="relative w-[100vw] h-full flex-shrink-0" aria-hidden="true">
          <Image
            src={r2("/clouds2.webp")}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            className="object-contain object-top"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
