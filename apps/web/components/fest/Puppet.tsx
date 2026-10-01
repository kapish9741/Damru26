"use client";

import React, { useEffect } from "react";
import { motion, useAnimation } from "framer-motion";

interface PuppetProps {
  id: number;
  src: string;
  alt: string;
  className?: string;
  delay?: number;
  mirrored?: boolean;
  isRevealing?: boolean;
}

export default function Puppet({
  id,
  src,
  alt,
  className = "",
  delay = 0,
  mirrored = false,
  isRevealing = false,
}: PuppetProps) {
  const duration = 3.6 + id * 0.4;
  const isFemale = id === 2 || id === 3;
  const controls = useAnimation();

  useEffect(() => {
    if (isRevealing) {
      controls.start({
        opacity: 1,
        y: [0, -10, 0],
        scale: [1, 1.02, 1],
        rotateZ: mirrored ? [0, 1.5, 0, -1.5, 0] : [0, -1.5, 0, 1.5, 0],
        rotateY: mirrored ? [0, -5, 0, 5, 0] : [0, 5, 0, -5, 0],
        transition: {
          opacity: { duration: 0.8, delay: 0.1 + delay * 0.15 },
          y: { repeat: Infinity, duration, ease: "easeInOut", delay: delay * 0.2 },
          scale: { repeat: Infinity, duration, ease: "easeInOut", delay: delay * 0.2 },
          rotateZ: { repeat: Infinity, duration: duration * 1.15, ease: "easeInOut", delay: delay * 0.3 },
          rotateY: { repeat: Infinity, duration: duration * 1.25, ease: "easeInOut", delay: delay * 0.25 },
        }
      });
    }
  }, [isRevealing, controls, duration, delay, mirrored]);

  return (
    <div
      className={`relative select-none pointer-events-none flex flex-col items-center ${className}`}
      style={{ perspective: "1000px" }}
    >
      {/* 3D Puppet Body */}
      <motion.div
        initial={{ opacity: 0, y: 35, scale: 0.95 }}
        animate={controls}
        style={{
          transformOrigin: "top center",
          transformStyle: "preserve-3d",
          willChange: "transform",
          filter:
            "drop-shadow(0 24px 26px rgba(0,0,0,0.75)) drop-shadow(0 10px 14px rgba(0,0,0,0.5)) drop-shadow(0 2px 4px rgba(0,0,0,0.35))",
        }}
      >
        <img
          src={src}
          alt={alt}
          className={`w-full h-auto object-contain filter contrast-[1.08] brightness-[1.03] ${
            mirrored ? "-scale-x-100" : ""
          }`}
          draggable={false}
        />
      </motion.div>

      {/* 3D Ground Contact Shadow on the wooden stage floor */}
      <motion.div
        className="h-4 rounded-[100%] pointer-events-none -mt-4"
        style={{
          width: isFemale ? "85%" : "65%",
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.85) 0%, rgba(20,5,5,0.5) 45%, transparent 75%)",
          filter: "blur(5px)",
          transform: "rotateX(72deg)",
        }}
        initial={{ opacity: 0 }}
        animate={isRevealing ? {
          opacity: [0.85, 0.5, 0.85],
          scale: [1, 0.88, 1],
        } : { opacity: 0 }}
        transition={isRevealing ? {
          repeat: Infinity,
          duration,
          ease: "easeInOut",
          delay: delay * 0.2,
        } : {}}
      />
    </div>
  );
}
