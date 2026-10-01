"use client";

import React from "react";
import { motion } from "framer-motion";
import LoaderCurtain from "./LoaderCurtain";
import Puppet from "./Puppet";
import Countdown from "./Countdown";

export default function FestHero() {
  return (
    <div className="relative w-full h-[100dvh] min-h-[640px] overflow-hidden bg-[#140505] select-none">
      <LoaderCurtain />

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
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 2.1, ease: "easeOut" }}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 sm:gap-4 pointer-events-auto z-30"
        >
          <img
            src="/assets/fest-logo.png"
            alt="Damru '26 Fest Logo"
            className="w-40 sm:w-52 md:w-60 lg:w-72 max-w-[50vw] h-auto object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] hover:scale-105 transition-transform duration-500 cursor-pointer"
            draggable={false}
          />
          <Countdown targetDate={new Date("2026-11-20T10:00:00")} />
        </motion.div>

        {/* Left outer: Male Drummer */}
        <div
          className="absolute flex flex-col items-end"
          style={{ bottom: "12%", left: "5%", width: "clamp(150px, 15vw, 260px)" }}
        >
          <div className="w-full drop-shadow-[0_15px_28px_rgba(0,0,0,0.75)]">
            <Puppet id={1} src="/assets/puppet-1.png" alt="Rajasthani Puppet Drummer" delay={0} />
          </div>
        </div>

        {/* Left inner: Female Dancer */}
        <div
          className="absolute z-10 flex flex-col items-end"
          style={{ bottom: "11.5%", left: "18%", width: "clamp(180px, 19vw, 330px)" }}
        >
          <div className="w-full drop-shadow-[0_15px_28px_rgba(0,0,0,0.75)]">
            <Puppet id={2} src="/assets/puppet-2.png" alt="Rajasthani Puppet Dancer" delay={1} />
          </div>
        </div>

        {/* Right inner: Female Dancer */}
        <div
          className="absolute z-10 flex flex-col items-end"
          style={{ bottom: "11.5%", right: "18%", width: "clamp(180px, 19vw, 330px)" }}
        >
          <div className="w-full drop-shadow-[0_15px_28px_rgba(0,0,0,0.75)]">
            <Puppet id={3} src="/assets/puppet-4.png" alt="Rajasthani Puppet Dancer" delay={2} />
          </div>
        </div>

        {/* Right outer: Male Drummer */}
        <div
          className="absolute flex flex-col items-end"
          style={{ bottom: "12%", right: "5%", width: "clamp(150px, 15vw, 260px)" }}
        >
          <div className="w-full drop-shadow-[0_15px_28px_rgba(0,0,0,0.75)]">
            <Puppet id={4} src="/assets/puppet-3.png" alt="Rajasthani Puppet Drummer" delay={3} mirrored={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
