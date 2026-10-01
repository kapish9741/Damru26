"use client";

import React from "react";
import { motion } from "framer-motion";
import LoaderCurtain from "./LoaderCurtain";
import Puppet from "./Puppet";
import Countdown from "./Countdown";
import CurtainOverlay from "./CurtainOverlay";

export default function FestHero() {
  return (
    <div className="relative w-full h-[100dvh] min-h-[580px] overflow-hidden bg-[#140505] select-none">
      <LoaderCurtain />
      <CurtainOverlay />

      {/* Royal Rajasthani Palace Stage Background */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <img
          src="/assets/background3.png"
          alt="Royal Rajasthani Palace Stage"
          className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.05]"
          draggable={false}
        />
        <div className="absolute inset-0 bg-radial from-transparent via-[#250202]/25 to-[#120101]/70 pointer-events-none" />
      </div>

      {/* Central Content: Damru Logo + Countdown (z-40: layered cleanly in front of strings) */}
      {/* Moved a little more below in the frame: top-[31.5%] on mobile, top-[17%] on desktop */}
      <div className="absolute inset-0 z-40 pointer-events-none select-none flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -25, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 2.1, ease: "easeOut" }}
          className="absolute top-[31.5%] sm:top-[26%] md:top-[17%] left-0 right-0 mx-auto flex flex-col items-center gap-1.5 sm:gap-2.5 md:gap-4 pointer-events-auto z-40 w-full px-2 sm:px-4 max-w-2xl"
        >
          <img
            src="/assets/damrunew.png"
            alt="Damru '26 Fest Logo"
            className="w-[50vw] min-w-[165px] max-w-[215px] sm:w-60 md:w-72 lg:w-80 xl:w-96 md:max-w-[65vw] h-auto object-contain filter drop-shadow-[0_0_16px_rgba(255,255,255,0.28)] drop-shadow-[0_8px_20px_rgba(0,0,0,0.7)] hover:scale-105 transition-transform duration-500 cursor-pointer"
            draggable={false}
          />
          <Countdown targetDate={new Date("2026-11-20T10:00:00")} />
        </motion.div>
      </div>

      {/* Puppets Composition Layer (z-30: strings hang behind central logo/countdown) */}
      <div className="absolute inset-0 z-30 pointer-events-none select-none">
        {/* Puppet 1: Left Outer Male Drummer */}
        {/* Slightly increased scale: bottom: 16.5%, left: 1.5%, width: clamp(98px, 25.5vw, 126px) */}
        <div
          className="absolute flex flex-col items-end z-10 bottom-[16.5%] left-[1.5%] w-[clamp(98px,25.5vw,126px)] md:bottom-[11%] md:left-[5%] md:w-[clamp(160px,16.5vw,280px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={1} src="/assets/puppet-1.png" alt="Rajasthani Puppet Drummer" delay={0} />
          </div>
        </div>

        {/* Puppet 2: Left Inner Female Dancer */}
        {/* Slightly increased scale: bottom: 13.5%, left: 21.5%, width: clamp(106px, 28vw, 138px) */}
        <div
          className="absolute flex flex-col items-end z-20 bottom-[13.5%] left-[21.5%] w-[clamp(106px,28vw,138px)] md:bottom-[10.5%] md:left-[17.5%] md:w-[clamp(195px,20.5vw,350px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={2} src="/assets/puppet-2.png" alt="Rajasthani Puppet Dancer" delay={1} />
          </div>
        </div>

        {/* Puppet 3: Right Inner Female Dancer */}
        {/* Slightly increased scale: bottom: 13.5%, right: 21.5%, width: clamp(106px, 28vw, 138px) */}
        <div
          className="absolute flex flex-col items-end z-20 bottom-[13.5%] right-[21.5%] w-[clamp(106px,28vw,138px)] md:bottom-[10.5%] md:right-[17.5%] md:w-[clamp(195px,20.5vw,350px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={3} src="/assets/puppet-4.png" alt="Rajasthani Puppet Dancer" delay={2} />
          </div>
        </div>

        {/* Puppet 4: Right Outer Male Drummer */}
        {/* Slightly increased scale: bottom: 16.5%, right: 1.5%, width: clamp(98px, 25.5vw, 126px) */}
        <div
          className="absolute flex flex-col items-end z-10 bottom-[16.5%] right-[1.5%] w-[clamp(98px,25.5vw,126px)] md:bottom-[11%] md:right-[5%] md:w-[clamp(160px,16.5vw,280px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={4} src="/assets/puppet-3.png" alt="Rajasthani Puppet Drummer" delay={3} mirrored={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
