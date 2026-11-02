"use client";

import Image from "next/image";
import { CldImage } from "next-cloudinary";
import { cld, cldId } from "@/lib/cloudinary";

// the clouds come from Cloudinary (CldImage) once uploaded, from /public otherwise
const CLOUDS_ID = cldId("/clouds2.png");
const Clouds = CLOUDS_ID ? CldImage : Image;
const CLOUDS_SRC = CLOUDS_ID ?? "/clouds2.png";

export default function CloudsLayerWeb() {
  return (
    <div
      className="absolute inset-0 z-[5] pointer-events-none select-none overflow-hidden"
      style={{
        maskImage: `url('${cld("/assets/cloud_mask_web.png")}')`,
        WebkitMaskImage: `url('${cld("/assets/cloud_mask_web.png")}')`,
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
          <Clouds
            src={CLOUDS_SRC}
            alt="Drifting Rajasthani sunset clouds"
            fill
            priority
            className="object-contain object-top"
            draggable={false}
          />
        </div>

        {/* Set B (Exact duplicate for seamless looping) */}
        <div className="relative w-[100vw] h-full flex-shrink-0" aria-hidden="true">
          <Clouds
            src={CLOUDS_SRC}
            alt=""
            fill
            priority
            className="object-contain object-top"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
