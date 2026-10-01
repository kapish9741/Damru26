"use client";

import React from "react";
import { motion } from "framer-motion";

interface PuppetProps {
  id: number;
  src: string;
  alt: string;
  className?: string;
  delay?: number;
  mirrored?: boolean;
}

export default function Puppet({
  id,
  src,
  alt,
  className = "",
  delay = 0,
  mirrored = false,
}: PuppetProps) {
  // Marionette swaying & string floating animation
  return (
    <motion.div
      className={`select-none pointer-events-none drop-shadow-[0_12px_20px_rgba(0,0,0,0.6)] ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: 1,
        y: [0, -8, 0],
        rotate: mirrored ? [0, 1.2, 0, -1.2, 0] : [0, -1.2, 0, 1.2, 0],
      }}
      transition={{
        opacity: { duration: 0.8, delay: 2.2 + delay * 0.15 },
        y: {
          repeat: Infinity,
          duration: 3.5 + id * 0.5,
          ease: "easeInOut",
          delay: delay * 0.2,
        },
        rotate: {
          repeat: Infinity,
          duration: 4.2 + id * 0.6,
          ease: "easeInOut",
          delay: delay * 0.3,
        },
      }}
      style={{
        transformOrigin: "top center",
        willChange: "transform",
      }}
    >
      <img
        src={src}
        alt={alt}
        className={`w-full h-auto object-contain filter contrast-[1.05] brightness-[1.02] ${
          mirrored ? "-scale-x-100" : ""
        }`}
        draggable={false}
      />
    </motion.div>
  );
}
