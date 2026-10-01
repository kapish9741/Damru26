"use client";

import React from "react";
import { motion } from "framer-motion";

export default function CurtainOverlay() {
  return (
    <motion.div
      className="hidden md:block fixed inset-0 w-full h-[100dvh] pointer-events-none select-none z-50 overflow-hidden"
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        delay: 3.1,
        duration: 0.5,
        ease: "easeInOut",
      }}
    >
      <img
        src="/assets/curtainsmain.png"
        alt="Ornate Rajasthani Theatre Curtains"
        className="w-full h-full object-fill object-center pointer-events-none filter brightness-[0.98] contrast-[1.02] drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
        draggable={false}
      />
    </motion.div>
  );
}

