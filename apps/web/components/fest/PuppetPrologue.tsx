"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, useAnimate } from "framer-motion";
import Image from "next/image";

interface PuppetPrologueProps {
  onFinish: () => void;
}

const CONFIG = {
  zoomScale: 4.5,
  zoomScaleMobile: 3.5,
  faceOriginX: "55%",
  faceOriginY: "23%",
};

export default function PuppetPrologue({ onFinish }: PuppetPrologueProps) {
  const [scope, animate] = useAnimate();
  const [showSkip, setShowSkip] = useState(false);
  const skipRef = useRef(false);

  useEffect(() => {
    // Lock body scroll during the act
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let active = true;

    const playTimeline = async () => {
      if (!active) return;

      const isMobile = window.innerWidth < 768;
      const zoom = isMobile ? CONFIG.zoomScaleMobile : CONFIG.zoomScale;

      // Reset initial states immediately
      await animate(".text-pop", { opacity: 0, scale: 0.5 }, { duration: 0 });
      await animate(".puppet-container", { x: "-100vw", y: 0, scale: 1, rotate: 0, skewX: 0 }, { duration: 0 });
      await animate(".puppet-sprite", { y: 0, rotate: 0, scaleY: 1, scaleX: 1, filter: "blur(0px)", x: 0 }, { duration: 0 });

      setShowSkip(true);

      if (skipRef.current) return;

      // Beat 1 – Strut in from the left (0.0–1.2s)
      animate(".puppet-container", { x: ["-100vw", "0vw"] }, { duration: 1.2, ease: "easeOut" });
      
      // Marionette bobbing & sway
      animate(
        ".puppet-sprite",
        {
          y: [0, -8, 0, -8, 0, -8, 0],
          rotate: [0, 4, -4, 4, -4, 4, 0],
          scaleY: [1, 0.95, 1, 0.95, 1, 0.95, 1]
        },
        { duration: 1.2, ease: "linear" }
      );

      await animate(".puppet-container", { x: "0vw" }, { duration: 1.2, ease: "easeOut" });

      if (skipRef.current) return;
      
      // Dhum pop on landing
      animate("#pop-dhum-1", { opacity: [0, 1, 0], scale: [0.5, 1.1, 1] }, { duration: 0.8, times: [0, 0.2, 1] });

      // Beat 2 – Anticipation (1.2–1.6s)
      await animate(".puppet-container", { scale: 0.96, y: 10 }, { duration: 0.15 });
      await animate(".puppet-sprite", { rotate: [-3, 3, 0] }, { duration: 0.25 });

      if (skipRef.current) return;

      // Beat 3 – ZOOM TO FACE (1.6–2.6s)
      // Custom ease to simulate back.out(1.4)
      animate(".puppet-container", { scale: zoom, y: 0 }, { duration: 1.0, ease: [0.34, 1.4, 0.64, 1] });
      
      await new Promise(r => setTimeout(r, 400)); // wait a bit before shaking
      if (skipRef.current) return;

      // Face shake while zoomed
      animate("#pop-dhum-2", { opacity: [0, 1, 0], scale: [0.5, 1.2, 1] }, { duration: 0.8 });
      await animate(
        ".puppet-sprite",
        { x: [-6, 6, -6, 6, 0], rotate: [-3, -3, -3, -3, -3], scaleY: [1, 0.97, 1.03, 0.97, 1] },
        { duration: 0.4 }
      );
      
      await new Promise(r => setTimeout(r, 400)); // Hold

      if (skipRef.current) return;

      // Beat 4 – Zoom back out (2.6–3.4s)
      await animate(".puppet-container", { scale: [zoom, 0.95, 1] }, { duration: 0.8, ease: "easeInOut", times: [0, 0.7, 1] });
      await animate(".puppet-sprite", { rotate: 0 }, { duration: 0.1 });

      if (skipRef.current) return;

      // Beat 5 – Swish out to the right (3.4–4.2s)
      await animate(".puppet-container", { rotate: -6, x: -20 }, { duration: 0.15 });
      animate(".puppet-sprite", { filter: ["blur(0px)", "blur(4px)", "blur(0px)"] }, { duration: 0.6 });
      await animate(".puppet-container", { x: "100vw", rotate: 8, skewX: -8 }, { duration: 0.6, ease: "easeIn" });

      if (skipRef.current) return;

      // Beat 6 – The peek-a-boo (4.2–5.6s)
      await new Promise(r => setTimeout(r, 400)); // empty stage pause
      
      if (skipRef.current) return;

      // Reset for peek-a-boo
      await animate(".puppet-container", { x: "85vw", y: 20, rotate: -10, skewX: 0, scale: 1 }, { duration: 0 });
      await animate(".puppet-sprite", { scaleX: -1, rotate: 0 }, { duration: 0 });
      
      animate("#pop-psst", { opacity: [0, 1, 0], scale: [0.5, 1.1, 1] }, { duration: 1.0 });
      await animate(".puppet-container", { x: "65vw" }, { duration: 0.4, ease: "easeOut" }); // Slide in
      
      await animate(".puppet-sprite", { rotate: [-2, 2, 0] }, { duration: 0.3 }); // Wiggle
      await new Promise(r => setTimeout(r, 500)); // Hold
      
      if (skipRef.current) return;

      await animate(".puppet-container", { x: "100vw" }, { duration: 0.3, ease: "easeIn" }); // Retreat

      if (!skipRef.current && active) {
        onFinish();
      }
    };

    // Small delay to ensure images/fonts are somewhat loaded
    const timer = setTimeout(() => {
      playTimeline();
    }, 100);

    return () => {
      active = false;
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
    };
  }, [animate, onFinish]);

  const handleSkip = () => {
    skipRef.current = true;
    document.body.style.overflow = "auto"; // reset eagerly
    onFinish();
  };

  return (
    <div
      ref={scope}
      className="fixed inset-0 z-[110] pointer-events-none flex items-end justify-center overflow-hidden"
    >
      <div className="absolute inset-0 pointer-events-auto" />
      
      <motion.div 
        className="puppet-container absolute bottom-[10%] w-[clamp(200px,35vh,350px)] h-[clamp(380px,65vh,650px)] flex items-end justify-center will-change-transform"
        style={{ transformOrigin: `${CONFIG.faceOriginX} ${CONFIG.faceOriginY}` }}
      >
        <motion.div 
          className="puppet-sprite relative w-full h-full will-change-transform"
          style={{ transformOrigin: `${CONFIG.faceOriginX} ${CONFIG.faceOriginY}` }}
        >
          <Image 
            src="/assets/puppet-1.png"
            alt="Prologue Puppet"
            fill
            className="object-contain"
            priority
          />
        </motion.div>

        {/* Text pops */}
        <motion.div id="pop-dhum-1" className="text-pop absolute top-1/2 -left-[30%] bg-[#7B0000] text-[#F3E5AB] font-bold py-1.5 px-4 rounded-2xl shadow-lg border-2 border-[#D4AF37] whitespace-nowrap text-lg sm:text-xl" aria-hidden="true">
          ढम ढम!
        </motion.div>
        
        <motion.div id="pop-dhum-2" className="text-pop absolute top-[25%] -right-[30%] bg-[#7B0000] text-[#F3E5AB] font-bold py-1.5 px-4 rounded-2xl shadow-lg border-2 border-[#D4AF37] whitespace-nowrap text-lg sm:text-xl" aria-hidden="true">
          Dhum!
        </motion.div>
        
        <motion.div id="pop-psst" className="text-pop absolute top-[35%] left-0 bg-[#7B0000] text-[#F3E5AB] font-bold py-1.5 px-4 rounded-2xl shadow-lg border-2 border-[#D4AF37] whitespace-nowrap text-lg sm:text-xl" aria-hidden="true">
          Psst… पधारो सा!
        </motion.div>
      </motion.div>

      {showSkip && (
        <button
          onClick={handleSkip}
          className="absolute bottom-6 right-6 z-[120] pointer-events-auto bg-black/40 hover:bg-black/60 text-[#D4AF37] border border-[#D4AF37]/40 px-4 py-2 rounded-full font-medium tracking-wide backdrop-blur-sm transition-colors focus:ring-2 focus:ring-[#D4AF37] focus:outline-none"
        >
          Skip ▸
        </button>
      )}
    </div>
  );
}
