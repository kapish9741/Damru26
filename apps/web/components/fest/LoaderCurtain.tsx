"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LoaderCurtainProps {
  onAnimationFinished?: () => void;
}

export default function LoaderCurtain({
  onAnimationFinished,
}: LoaderCurtainProps) {
  const [isRemoved, setIsRemoved] = useState(false);

  if (isRemoved) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] w-screen h-[100dvh] pointer-events-none select-none overflow-hidden"
        initial={{ y: "0%" }}
        animate={{ y: "-105%" }}
        transition={{
          delay: 2.0,
          duration: 1.8,
          ease: [0.76, 0, 0.24, 1], // Smooth theatrical curtain hoist easing
        }}
        onAnimationComplete={() => {
          setIsRemoved(true);
          onAnimationFinished?.();
        }}
        style={{ willChange: "transform" }}
      >
        <img
          src="/assets/loader.png"
          alt="Royal Theatrical Curtain"
          className="w-full h-full object-cover object-top filter drop-shadow-[0_25px_35px_rgba(0,0,0,0.85)]"
          draggable={false}
          priority-hint="high"
        />
      </motion.div>
    </AnimatePresence>
  );
}
