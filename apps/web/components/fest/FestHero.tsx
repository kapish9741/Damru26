"use client";

import { r2, r2Avif } from "@/lib/r2";
import { motion } from "framer-motion";
import Puppet from "./Puppet";
import AvifImage from "@/components/ui/AvifImage";
import CloudsLayerWeb from "./CloudsLayerWeb";
import RiverLayer from "./RiverLayer";
import Campfire from "./Campfire";
import { FEST_VENUE } from "@/lib/fest";
import styles from "./FestHero.module.css";

// the puppets are at most ~102px wide on phones and ~298px from md up (see their wrappers below)
const PUPPET_SIZES = "(min-width: 768px) 298px, 138px";

export default function FestHero() {
  return (
    <div id="hero" className="relative w-full h-[100svh] min-h-[500px] sm:min-h-[580px] overflow-hidden bg-[#140505] select-none filter saturate-[0.9] brightness-[1.04]">

      {/* Royal Rajasthani Palace Stage Background */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <AvifImage
          src="/assets/new_bg-fx.webp"
          fetchPriority="high"
          width={1740}
          height={904}
          alt="Royal Rajasthani Palace Stage"
          className="w-full h-full object-cover object-center"
          draggable={false}
        />
        <div className="absolute inset-0 bg-radial from-transparent via-[#250202]/25 to-[#120101]/70 pointer-events-none" />
      </div>

      {/* Moving Sunset Clouds (z-[5]) with smooth fade towards the background end */}
      <CloudsLayerWeb />

      {/* Subtle River Water Surface Flow (z-[7]: sits behind architectural plate z-[8]) */}
      <RiverLayer />

      {/* Architectural Foreground Occluder Plate (z-[8]: Pillars, Eaves, Tree, Palace, Stage Floor, Bushes in front of clouds and river) */}
      <div className="absolute inset-0 w-full h-full z-[8] pointer-events-none select-none overflow-hidden">
        <AvifImage
          src="/assets/new_fg_plate-fx.webp"
          loading="eager"
          width={1740}
          height={904}
          alt=""
          className="w-full h-full object-cover object-center"
          draggable={false}
        />
      </div>

      <div aria-hidden="true" className={`${styles.firecrackers} absolute inset-0 z-[9] pointer-events-none`}>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Navbar measures this slot and glides the visible logo into the navigation on scroll. */}
      <div className="absolute inset-0 z-40 pointer-events-none select-none">
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
          className="absolute inset-x-0 top-[20%] sm:top-[12%] lg:top-[15%] mx-auto flex max-w-2xl flex-col items-center gap-2 px-4 sm:gap-3"
        >
          <h1 className="flex flex-col items-center">
            <span className="sr-only">Damru &apos;26 — The Royal Cultural Extravaganza at Rishihood University, Sonipat</span>
            <img
              id="hero-logo-slot"
              src={r2("/assets/Group 1.svg")}
              width={4968}
              height={2701}
              alt="Damru '26 logo"
              className={`${styles.logoSlot} invisible aspect-[4968/2701] object-contain translate-x-[2%]`}
              draggable={false}
            />
          </h1>
          <div className={`${styles.tagline} flex items-center justify-center gap-2`}>
            <span aria-hidden="true" className="h-px w-4 shrink-0 bg-gradient-to-r from-transparent to-[#d4af37]/70 sm:w-8" />
            <p className="font-cinzel text-center text-balance text-[10px] font-semibold uppercase tracking-widest text-[#f5d77f] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:text-xs md:text-sm">
              {FEST_VENUE.heroTagline}
            </p>
            <span aria-hidden="true" className="h-px w-4 shrink-0 bg-gradient-to-l from-transparent to-[#d4af37]/70 sm:w-8" />
          </div>
        </motion.div>
      </div>

      {/* Royal Festive Campfire on Central Stage Land (z-25: sits naturally on the earthen floor) */}
      <Campfire />

      {/* Puppets Composition Layer (z-30: strings hang behind central logo/countdown) */}
      <div className="absolute inset-0 z-30 pointer-events-none select-none">
        {/* Puppet 1: Left Outer Male Drummer */}
        <div
          className="absolute flex flex-col items-end z-10 bottom-[8%] min-[400px]:bottom-[11%] sm:bottom-[14%] left-[0.5%] w-[clamp(84px,23.5vw,126px)] md:bottom-[9.5%] md:left-[5%] md:w-[clamp(136px,14vw,238px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={1} src="/assets/puppet-1.webp" smallSrc="/assets/puppet-1-320.webp" width={414} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Drummer" delay={0} />
          </div>
        </div>

        {/* Puppet 2: Left Inner Female Dancer */}
        <div
          className="absolute flex flex-col items-end z-20 bottom-[6.5%] min-[400px]:bottom-[9%] sm:bottom-[11.5%] left-[17.5%] w-[clamp(92px,25.5vw,138px)] md:bottom-[9%] md:left-[17.5%] md:w-[clamp(165px,17.5vw,298px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={2} src="/assets/puppet-2.webp" smallSrc="/assets/puppet-2-320.webp" width={581} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Dancer" delay={1} />
          </div>
        </div>

        {/* Puppet 3: Right Inner Female Dancer */}
        <div
          className="absolute flex flex-col items-end z-20 bottom-[6.5%] min-[400px]:bottom-[9%] sm:bottom-[11.5%] right-[17.5%] w-[clamp(92px,25.5vw,138px)] md:bottom-[9%] md:right-[17.5%] md:w-[clamp(165px,17.5vw,298px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={3} src="/assets/puppet-4.webp" smallSrc="/assets/puppet-4-320.webp" width={581} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Dancer" delay={2} />
          </div>
        </div>

        {/* Puppet 4: Right Outer Male Drummer */}
        <div
          className="absolute flex flex-col items-end z-10 bottom-[8%] min-[400px]:bottom-[11%] sm:bottom-[14%] right-[0.5%] w-[clamp(84px,23.5vw,126px)] md:bottom-[9.5%] md:right-[5%] md:w-[clamp(136px,14vw,238px)] transition-all duration-300"
        >
          <div className="w-full">
            <Puppet id={4} src="/assets/puppet-3.webp" smallSrc="/assets/puppet-3-320.webp" width={406} sizes={PUPPET_SIZES} alt="Rajasthani Puppet Drummer" delay={3} mirrored={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
