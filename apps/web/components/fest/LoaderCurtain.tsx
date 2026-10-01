"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LoaderCurtainProps {
  onAnimationFinished?: () => void;
  startReveal?: boolean;
}

export default function LoaderCurtain({
  onAnimationFinished,
  startReveal = false,
}: LoaderCurtainProps) {
  const [isRemoved, setIsRemoved] = useState(false);

  if (isRemoved) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] w-screen h-[100dvh] pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Left Curtain Panel (0 to 50vw) — stops at the exact static frame position (-93.8%) and seamlessly cross-fades into static curtain */}
        <motion.div
          className="absolute left-0 top-0 w-[calc(50vw+0.5px)] h-full overflow-hidden"
          initial={{ x: "0%", opacity: 1 }}
          animate={startReveal ? { x: "-93.8%", opacity: 0 } : { x: "0%", opacity: 1 }}
          transition={{
            x: {
              delay: 0.1,
              duration: 1.4,
              ease: [0.77, 0, 0.175, 1],
            },
            opacity: {
              delay: 1.2,
              duration: 0.5,
              ease: "easeInOut",
            },
          }}
          style={{ willChange: "transform, opacity" }}
        >
          <img
            src="/assets/maincurtain5.png"
            alt="Theatrical Loader Curtain (Left)"
            className="absolute left-0 top-0 w-[100vw] max-w-none h-full object-fill object-left select-none pointer-events-none filter brightness-[0.98] contrast-[1.02]"
            draggable={false}
            fetchPriority="high"
          />
        </motion.div>

        {/* Right Curtain Panel (50vw to 100vw) — stops at the exact static frame position (+93.8%) and seamlessly cross-fades into static curtain */}
        <motion.div
          className="absolute left-[50vw] top-0 w-[50vw] h-full overflow-hidden"
          initial={{ x: "0%", opacity: 1 }}
          animate={startReveal ? { x: "93.8%", opacity: 0 } : { x: "0%", opacity: 1 }}
          transition={{
            x: {
              delay: 0.1,
              duration: 1.4,
              ease: [0.77, 0, 0.175, 1],
            },
            opacity: {
              delay: 1.2,
              duration: 0.5,
              ease: "easeInOut",
            },
          }}
          onAnimationComplete={() => {
            if (startReveal) {
              setIsRemoved(true);
              onAnimationFinished?.();
            }
          }}
          style={{ willChange: "transform, opacity" }}
        >
          <img
            src="/assets/maincurtain5.png"
            alt="Theatrical Loader Curtain (Right)"
            className="absolute right-0 top-0 w-[100vw] max-w-none h-full object-fill object-right select-none pointer-events-none filter brightness-[0.98] contrast-[1.02]"
            draggable={false}
            fetchPriority="high"
          />
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
