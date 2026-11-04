"use client";

import { r2, r2Avif } from "@/lib/r2";
import React from "react";
import { motion } from "framer-motion";
import Puppet from "./Puppet";
import Countdown from "./Countdown";
import CloudsLayerWeb from "./CloudsLayerWeb";
import RiverLayer from "./RiverLayer";
import Campfire from "./Campfire";

// the puppets are at most ~102px wide on phones and ~298px from md up (see their wrappers below)
const PUPPET_SIZES = "(min-width: 768px) 298px, 102px";

export default function FestHero() {
  return (
    <div id="hero" className="relative w-full h-[100svh] min-h-[500px] sm:min-h-[580px] overflow-hidden bg-[#140505] select-none filter saturate-[0.9] brightness-[1.04]">

      {/* Royal Rajasthani Palace Stage Background */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        {/* AVIF where the browser takes it (about half the size, same look), the WebP everywhere else */}
        <picture className="contents">
          {r2Avif("/assets/new_bg-fx.webp") && <source type="image/avif" srcSet={r2Avif("/assets/new_bg-fx.webp")} />}
          <img
            src={r2("/assets/new_bg-fx.webp")}
            fetchPriority="high"
            width={1740}
            height={904}
            alt="Royal Rajasthani Palace Stage"
            className="w-full h-full object-cover object-center"
            draggable={false}
          />
        </picture>
        <div className="absolute inset-0 bg-radial from-transparent via-[#250202]/25 to-[#120101]/70 pointer-events-none" />
      </div>

      {/* Moving Sunset Clouds (z-[5]) with smooth fade towards the background end */}
      <CloudsLayerWeb />

      {/* Subtle River Water Surface Flow (z-[7]: sits behind architectural plate z-[8]) */}
      <RiverLayer />

      {/* Architectural Foreground Occluder Plate (z-[8]: Pillars, Eaves, Tree, Palace, Stage Floor, Bushes in front of clouds and river) */}
      <div className="absolute inset-0 w-full h-full z-[8] pointer-events-none select-none overflow-hidden">
        <picture className="contents">
          {r2Avif("/assets/new_fg_plate-fx.webp") && (
            <source type="image/avif" srcSet={r2Avif("/assets/new_fg_plate-fx.webp")} />
          )}
          <img
            src={r2("/assets/new_fg_plate-fx.webp")}
            loading="eager"
            width={1740}
            height={904}
            alt=""
            className="w-full h-full object-cover object-center"
            draggable={false}
          />
        </picture>
      </div>

      {/* Central Content: Damru Logo slot + Countdown (z-40: shifted into open sky). The visible logo is the fixed one in Navbar, which shrinks into the nav on scroll. */}
      <div className="absolute inset-0 z-40 pointer-events-none select-none flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
          className="absolute top-[6%] min-[400px]:top-[9%] sm:top-[13.5%] md:top-[10%] lg:top-[11%] left-0 right-0 mx-auto flex flex-col items-center gap-1.5 sm:gap-3 md:gap-4 pointer-events-auto z-40 w-full px-2 sm:px-4 max-w-2xl"
        >
          <h1 className="flex flex-col items-center">
            <span className="sr-only">Damru &apos;26 — The Royal Cultural Extravaganza at Rishihood University, Sonipat</span>
            <img
              id="hero-logo-slot"
              src={r2("/assets/Group 1.svg")}
              width={4968}
              height={2701}
              alt="Damru '26 logo"
              className="invisible w-[45vw] min-w-[140px] max-w-[195px] sm:w-56 md:w-[280px] lg:w-[305px] xl:w-[340px] md:max-w-[55vw] aspect-[4968/2701] object-contain filter drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] drop-shadow-[0_1px_8px_rgba(254,230,182,0.35)] translate-x-[2%]"
              draggable={false}
            />
          </h1>
          <Countdown />
        </motion.div>
      </div>

      {/* Royal Festive Campfire on Central Stage Land (z-25: sits naturally on the earthen floor) */}
      <Campfire />

      {/* Puppets Composition Layer (z-30: strings hang behind central logo/countdown) */}
      <div className="absolute inset-0 z-30 pointer-events-none select-none">
        {/* Puppet 1: Left Outer Male Drummer */}
        <div
          className="absolute flex flex-col items-end z-10 bottom-[8%] min-[400px]:bottom-[11%] sm:bottom-[14%] left-[1.5%] w-[clamp(62px,17vw,94px)] md:bottom-[9.5%] md:left-[5%] md:w-[clamp(136px,14vw,238px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={1} src={r2("/assets/puppet-1.webp")} srcSet={`${r2("/assets/puppet-1-320.webp")} 320w, ${r2("/assets/puppet-1.webp")} 414w`} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Drummer" delay={0} />
          </div>
        </div>

        {/* Puppet 2: Left Inner Female Dancer */}
        <div
          className="absolute flex flex-col items-end z-20 bottom-[6.5%] min-[400px]:bottom-[9%] sm:bottom-[11.5%] left-[20%] w-[clamp(68px,18.5vw,102px)] md:bottom-[9%] md:left-[17.5%] md:w-[clamp(165px,17.5vw,298px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={2} src={r2("/assets/puppet-2.webp")} srcSet={`${r2("/assets/puppet-2-320.webp")} 320w, ${r2("/assets/puppet-2.webp")} 581w`} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Dancer" delay={1} />
          </div>
        </div>

        {/* Puppet 3: Right Inner Female Dancer */}
        <div
          className="absolute flex flex-col items-end z-20 bottom-[6.5%] min-[400px]:bottom-[9%] sm:bottom-[11.5%] right-[20%] w-[clamp(68px,18.5vw,102px)] md:bottom-[9%] md:right-[17.5%] md:w-[clamp(165px,17.5vw,298px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={3} src={r2("/assets/puppet-4.webp")} srcSet={`${r2("/assets/puppet-4-320.webp")} 320w, ${r2("/assets/puppet-4.webp")} 581w`} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Dancer" delay={2} />
          </div>
        </div>

        {/* Puppet 4: Right Outer Male Drummer */}
        <div
          className="absolute flex flex-col items-end z-10 bottom-[8%] min-[400px]:bottom-[11%] sm:bottom-[14%] right-[1.5%] w-[clamp(62px,17vw,94px)] md:bottom-[9.5%] md:right-[5%] md:w-[clamp(136px,14vw,238px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={4} src={r2("/assets/puppet-3.webp")} srcSet={`${r2("/assets/puppet-3-320.webp")} 320w, ${r2("/assets/puppet-3.webp")} 406w`} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Drummer" delay={3} mirrored={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
