"use client";

import { useEffect } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { GLORY_FLOOD_ID } from "@/lib/glory-entry";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";

/** The glories page. It opens out of the door's glow; the edition's glories are added here later. */
export default function GloryPage({ year }: { year: 2024 | 2025 }) {
  useEffect(() => {
    window.scrollTo(0, 0);
    setSmoothScrollPaused(false);
    // the glow the door left on <body> stays up across the route change; fade it out to reveal the page
    const flood = document.getElementById(GLORY_FLOOD_ID);
    if (!flood) return;
    const tween = gsap.to(flood, {
      opacity: 0,
      duration: 1,
      ease: "power2.out",
      onComplete: () => flood.remove(),
    });
    return () => {
      tween.kill();
      flood.remove();
    };
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#3f0b26] bg-[url('/pastgallery/pastglrbg.svg')] bg-[length:100%_auto] bg-top bg-repeat-y">
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col items-center px-4 pb-16 pt-10">
        <Link
          href="/#gallery"
          className="self-start text-sm tracking-widest text-[#f2b84b] uppercase hover:text-[#ffe3a0]"
        >
          ← Back
        </Link>
        <div className="mt-6 flex w-full items-center justify-center gap-4">
          <img src="/pastglory/past.png" alt="Past" className="w-[28vw] max-w-[260px] h-auto" width={1585} height={933} />
          <img src="/pastglory/glory.png" alt="Glory" className="w-[26vw] max-w-[240px] h-auto" width={2009} height={1653} />
        </div>
        <h1
          className="mt-8 text-3xl text-[#fcedcf] md:text-5xl"
          style={{ fontFamily: "var(--font-cinzel, serif)" }}
        >
          Damru {year}
        </h1>
        <div className="mt-10 flex flex-1 items-center justify-center text-[#fcedcf]/70">
          {/* the glories of this edition go here */}
        </div>
      </div>
    </main>
  );
}
