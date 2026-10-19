"use client";

import React from "react";
import { motion } from "framer-motion";

export default function Campfire() {
  return (
    <div className="absolute bottom-[2%] md:bottom-[1.2%] left-1/2 -translate-x-1/2 z-25 pointer-events-none select-none flex flex-col items-center">
      {/* Soft Ambient Ground Warm Glow */}
      <div className="absolute -bottom-1 w-[140%] h-8 bg-radial from-[#ff7a00]/35 via-[#d45000]/15 to-transparent blur-md rounded-full pointer-events-none animate-ember-pulse" />

      {/* Campfire Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
        className="relative w-[clamp(100px,26vw,135px)] md:w-[clamp(150px,14.5vw,230px)]"
      >
        {/* Solid Rocks, Embers, and Logs on the land (100% stationary) */}
        <img
          src="/assets/campfire_base.png"
          alt="Royal Festive Campfire"
          className="w-full h-auto object-contain filter drop-shadow-[0_0_18px_rgba(255,120,20,0.4)] drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]"
          draggable={false}
        />

        {/* Minimal realistic flame waver - smooth organic horizontal sway only, zero jumping */}
        <div className="absolute inset-0 w-full h-full animate-flame-smooth origin-[50%_72%] pointer-events-none">
          <img
            src="/assets/campfire_flames.png"
            alt=""
            className="w-full h-auto object-contain filter brightness-[1.03]"
            draggable={false}
          />
        </div>
      </motion.div>
    </div>
  );
}
