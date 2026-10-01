"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LoaderCurtain from "./LoaderCurtain";
import Puppet from "./Puppet";
import Countdown from "./Countdown";
import CurtainOverlay from "./CurtainOverlay";
import PuppetPrologue from "./PuppetPrologue";

export default function FestHero() {
  const [showPrologue, setShowPrologue] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Always show prologue for testing purposes right now
    setShowPrologue(true);
    setIsRevealing(false);
  }, []);

  const handlePrologueFinish = () => {
    setShowPrologue(false);
    setIsRevealing(true);
  };

  if (!isMounted) return null; // Avoid hydration mismatch

  return (
    <div className="relative w-full h-[100dvh] min-h-[640px] overflow-hidden bg-[#140505] select-none">
      {showPrologue && <PuppetPrologue onFinish={handlePrologueFinish} />}
      
      <LoaderCurtain startReveal={isRevealing} />
      <CurtainOverlay startReveal={isRevealing} />

      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <img
          src="/assets/background3.png"
          alt="Royal Rajasthani Palace Stage"
          className="w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.05]"
          draggable={false}
        />
        <div className="absolute inset-0 bg-radial from-transparent via-[#250202]/25 to-[#120101]/70 pointer-events-none" />
      </div>

      <div className="absolute inset-0 z-40 pointer-events-none select-none">
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.97 }}
          animate={isRevealing ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -30, scale: 0.97 }}
          transition={{ duration: 1.1, delay: 0.1, ease: "easeOut" }}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 sm:gap-4 pointer-events-auto z-30"
        >
          <img
            src="/assets/damrunew.png"
            alt="Damru '26 Fest Logo"
            className="w-48 sm:w-60 md:w-72 lg:w-80 xl:w-96 max-w-[65vw] h-auto object-contain filter drop-shadow-[0_0_16px_rgba(255,255,255,0.28)] drop-shadow-[0_8px_20px_rgba(0,0,0,0.7)] hover:scale-105 transition-transform duration-500 cursor-pointer"
            draggable={false}
          />
          <Countdown targetDate={new Date("2026-11-20T10:00:00")} />
        </motion.div>

        {/* Left outer: Male Drummer */}
        <div
          className="absolute flex flex-col items-end"
          style={{ bottom: "11%", left: "5%", width: "clamp(160px, 16.5vw, 280px)" }}
        >
          <div className="w-full">
            <Puppet id={1} src="/assets/puppet-1.png" alt="Rajasthani Puppet Drummer" delay={0} isRevealing={isRevealing} />
          </div>
        </div>

        {/* Left inner: Female Dancer */}
        <div
          className="absolute z-10 flex flex-col items-end"
          style={{ bottom: "10.5%", left: "17.5%", width: "clamp(195px, 20.5vw, 350px)" }}
        >
          <div className="w-full">
            <Puppet id={2} src="/assets/puppet-2.png" alt="Rajasthani Puppet Dancer" delay={1} isRevealing={isRevealing} />
          </div>
        </div>

        {/* Right inner: Female Dancer */}
        <div
          className="absolute z-10 flex flex-col items-end"
          style={{ bottom: "10.5%", right: "17.5%", width: "clamp(195px, 20.5vw, 350px)" }}
        >
          <div className="w-full">
            <Puppet id={3} src="/assets/puppet-4.png" alt="Rajasthani Puppet Dancer" delay={2} isRevealing={isRevealing} />
          </div>
        </div>

        {/* Right outer: Male Drummer */}
        <div
          className="absolute flex flex-col items-end"
          style={{ bottom: "11%", right: "5%", width: "clamp(160px, 16.5vw, 280px)" }}
        >
          <div className="w-full">
            <Puppet id={4} src="/assets/puppet-3.png" alt="Rajasthani Puppet Drummer" delay={3} mirrored={true} isRevealing={isRevealing} />
          </div>
        </div>
      </div>
    </div>
  );
}
