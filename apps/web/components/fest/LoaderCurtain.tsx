"use client";

import React from "react";
import { motion } from "framer-motion";

interface LoaderCurtainProps {
  onAnimationFinished?: () => void;
}

export default function LoaderCurtain({
  onAnimationFinished,
}: LoaderCurtainProps) {
  return (
    <div
      className="fixed inset-0 z-[100] w-screen h-[100dvh] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Left Curtain Panel (0 to 50vw) — smoothly moves to left edge and remains permanently frozen */}
      <motion.div
        className="absolute left-0 top-0 w-[calc(50vw+0.5px)] h-full overflow-hidden"
        initial={{ x: "0%" }}
        animate={{ x: "-92%" }}
        transition={{
          delay: 1.8,
          duration: 1.6,
          ease: [0.77, 0, 0.175, 1],
        }}
        style={{ willChange: "transform" }}
      >
        <img
          src="/assets/maincurtain5.png"
          alt="Theatrical Curtain (Left)"
          className="absolute left-0 top-0 w-[100vw] max-w-none h-full object-fill object-left select-none pointer-events-none filter brightness-[0.98] contrast-[1.02]"
          draggable={false}
          fetchPriority="high"
        />
      </motion.div>

      {/* Right Curtain Panel (50vw to 100vw) — smoothly moves to right edge and remains permanently frozen */}
      <motion.div
        className="absolute left-[50vw] top-0 w-[50vw] h-full overflow-hidden"
        initial={{ x: "0%" }}
        animate={{ x: "92%" }}
        transition={{
          delay: 1.8,
          duration: 1.6,
          ease: [0.77, 0, 0.175, 1],
        }}
        onAnimationComplete={() => {
          onAnimationFinished?.();
        }}
        style={{ willChange: "transform" }}
      >
        <img
          src="/assets/maincurtain5.png"
          alt="Theatrical Curtain (Right)"
          className="absolute right-0 top-0 w-[100vw] max-w-none h-full object-fill object-right select-none pointer-events-none filter brightness-[0.98] contrast-[1.02]"
          draggable={false}
          fetchPriority="high"
        />
      </motion.div>
    </div>
  );
}
