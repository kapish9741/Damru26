"use client";

import React from "react";
import { motion } from "framer-motion";
import LoaderCurtain from "./LoaderCurtain";
import MainCurtain from "./MainCurtain";
import Puppet from "./Puppet";
import Countdown from "./Countdown";

export default function FestHero() {
  return (
    <div className="relative w-full h-[100dvh] min-h-[640px] overflow-hidden bg-[#140505] select-none">
      {/* 1. INITIAL THEATRICAL LOADER CURTAIN (lifts upward on mount) */}
      <LoaderCurtain />

      {/* 2. BACKGROUND STAGE (Lowest layer) */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <img
          src="/assets/background.png"
          alt="Royal Rajasthani Palace Stage"
          className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.05]"
          draggable={false}
        />
        {/* Subtle ambient stage warmth */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#250202]/25 to-[#120101]/70 pointer-events-none" />
      </div>

      {/* 3. MAIN CURTAIN FRAME (Highest decorative frame layer, transparent center) */}
      <MainCurtain />

      {/* 4. HERO CONTENT (Vertically and horizontally centered in the open stage arch) */}
      <div className="relative z-20 w-full h-full flex flex-col items-center justify-center pt-6 sm:pt-8 md:pt-10 pb-6 sm:pb-8 px-2 sm:px-4 gap-3 sm:gap-4 md:gap-6">
        {/* TOP: FEST LOGO (Shifted downward independently without affecting puppets/countdown) */}
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 2.1, ease: "easeOut" }}
          className="flex flex-col items-center z-20 pointer-events-auto"
        >
          <img
            src="/assets/fest-logo.png"
            alt="Damru '26 Fest Logo"
            className="w-48 sm:w-60 md:w-72 lg:w-80 max-w-[80vw] h-auto object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] translate-y-6 sm:translate-y-8 md:translate-y-10 hover:scale-105 transition-transform duration-500 cursor-pointer"
            draggable={false}
          />
        </motion.div>

        {/* CENTER STAGE: 4 PUPPETS + COUNTDOWN (Symmetrically balanced around the central countdown) */}
        <div className="relative w-full max-w-5xl mx-auto flex items-center justify-center">
          {/* LEFT FLANK: Equal 50% flex column pulling inward */}
          <div className="flex-1 flex items-center justify-end -space-x-3 sm:-space-x-5 md:-space-x-6 z-10 pr-1 sm:pr-2">
            {/* Outer Left Drummer (Puppet 1) */}
            <div className="w-20 sm:w-28 md:w-36 lg:w-44 xl:w-48 shrink-0 drop-shadow-[0_15px_25px_rgba(0,0,0,0.7)]">
              <Puppet
                id={1}
                src="/assets/puppet-1.png"
                alt="Rajasthani Puppet Drummer"
                delay={0}
              />
            </div>

            {/* Inner Left Dancer (Puppet 2) */}
            <div className="w-24 sm:w-32 md:w-40 lg:w-48 xl:w-52 shrink-0 z-20 drop-shadow-[0_15px_25px_rgba(0,0,0,0.7)]">
              <Puppet
                id={2}
                src="/assets/puppet-2.png"
                alt="Rajasthani Puppet Dancer"
                delay={1}
              />
            </div>
          </div>

          {/* VISUAL CENTER: COUNTDOWN (Locked to exact center between the two equal columns) */}
          <div className="shrink-0 relative z-30 px-2 sm:px-4">
            <Countdown targetDate={new Date("2026-11-20T10:00:00")} />
          </div>

          {/* RIGHT FLANK: Equal 50% flex column extending outward */}
          <div className="flex-1 flex items-center justify-start -space-x-3 sm:-space-x-5 md:-space-x-6 z-10 pl-1 sm:pl-2">
            {/* Inner Right Dancer (Puppet 4) */}
            <div className="w-24 sm:w-32 md:w-40 lg:w-48 xl:w-52 shrink-0 z-20 drop-shadow-[0_15px_25px_rgba(0,0,0,0.7)]">
              <Puppet
                id={3}
                src="/assets/puppet-4.png"
                alt="Rajasthani Puppet Dancer"
                delay={2}
              />
            </div>

            {/* Outer Right Drummer (Puppet 3) */}
            <div className="w-20 sm:w-28 md:w-36 lg:w-44 xl:w-48 shrink-0 drop-shadow-[0_15px_25px_rgba(0,0,0,0.7)]">
              <Puppet
                id={4}
                src="/assets/puppet-3.png"
                alt="Rajasthani Puppet Drummer"
                delay={3}
                mirrored={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
