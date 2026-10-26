"use client";

import React from "react";
import { ArrowUp } from "lucide-react";
import { scrollToTarget } from "@/lib/smooth-scroll";

function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      stroke="currentColor"
      strokeWidth="1.75"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      stroke="currentColor"
      strokeWidth="1.75"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <polygon points="10 15 15 12 10 9" fill="currentColor" />
    </svg>
  );
}

function Star({ className = "" }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`h-2.5 w-2.5 shrink-0 select-none text-[#d4af37] drop-shadow-[0_0_6px_rgba(245,215,127,0.55)] ${className}`}
      aria-hidden="true"
    >
      <path d="M12 0C12 7.2 16.8 12 24 12C16.8 12 12 16.8 12 24C12 16.8 7.2 12 0 12C7.2 12 12 7.2 12 0Z" />
    </svg>
  );
}

const TOP_NAV_BUTTONS = [
  { label: "EVENTS", href: "#events" },
  { label: "SPONSORS", href: "#sponsors" },
  { label: "GALLERY", href: "#gallery" },
  { label: "CONTACT", href: "#contact" },
];

const EXPLORE_BUTTONS = [
  { label: "EVENTS & COMPETITIONS", href: "#events" },
  { label: "SPONSORS & PARTNERS", href: "#sponsors" },
  { label: "PAST GLORY GALLERY", href: "#gallery" },
  { label: "CONTACT & LOCATION", href: "#contact" },
];

const CELEBRATIONS = [
  { label: "Star Nights & Pronites", href: "#events" },
  { label: "Sangeet (Folk & Fusion)", href: "#events" },
  { label: "Nritya (Classical & Western)", href: "#events" },
  { label: "Natyamanch (Theatrical Arts)", href: "#events" },
  { label: "Heritage Haat & Bazaar", href: "#events" },
];

export default function Footer() {
  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  const handleBackToTop = () => {
    scrollToTarget(0, { duration: 1.6 });
  };

  return (
    <footer
      id="footer"
      className="relative w-full overflow-hidden bg-[#24091a] text-[#fcedcf] selection:bg-[#d4af37] selection:text-[#360202] pt-10 sm:pt-14 pb-6 sm:pb-8"
    >
      {/* Background Layer: Authentic Sunset Landscape Silhouette */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        {/* Soft atmospheric dusk base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2a0c20] via-[#210717] to-[#170410]" />

        {/* Sunset panoramic landscape spanning 100% edge-to-edge across the entire footer */}
        <div className="absolute inset-0 w-full h-full opacity-40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/SUNSETFOOTER.png"
            alt=""
            draggable={false}
            style={{ objectPosition: "center 25%" }}
            className="w-full h-full object-cover filter contrast-[1.05] brightness-[1.08]"
          />
        </div>

        {/* Subtle ambient lighting blend for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2a0c20]/80 via-[#210717]/50 to-[#170410]/80" />
        {/* top edge picks up the Contact page's dark floor, so the two pages run into each other with no seam */}
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#12030b] via-[#12030b]/60 to-transparent" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8 lg:px-12 flex flex-col gap-10 sm:gap-12">
        
        {/* Top Bar: Brand Logo & Navigation Buttons as before */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-5 border-b border-[#d4af37]/15">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(0, { duration: 1.6 });
            }}
            aria-label="Damru '26, back to top"
            className="block transition-transform duration-200 hover:scale-105 cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/Group 1.svg"
              alt="Damru '26"
              draggable={false}
              className="h-11 sm:h-13 w-auto object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
            />
          </a>

          {/* Navigation Buttons Row as before */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            <nav className="flex items-center gap-4 sm:gap-6">
              {TOP_NAV_BUTTONS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleScrollTo(e, link.href)}
                  className="font-cinzel text-xs font-semibold tracking-wider text-[#e8d7a7]/90 transition-colors duration-200 hover:text-[#fff5db] cursor-pointer uppercase"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            {/* Divider */}
            <div className="hidden sm:block h-3.5 w-px bg-[#d4af37]/30" />

            {/* Social Links */}
            <div className="flex items-center gap-3 text-[#e8d7a7]/90">
              <a
                href="https://www.instagram.com/damru.fest/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="transition-colors duration-200 hover:text-[#fff5db] hover:scale-105"
              >
                <InstagramIcon className="h-4.5 w-4.5" />
              </a>
              <a
                href="https://www.youtube.com/@rishihooduniversity"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="transition-colors duration-200 hover:text-[#fff5db] hover:scale-105"
              >
                <YoutubeIcon className="h-4.5 w-4.5" />
              </a>
            </div>

            {/* Back to top */}
            <button
              type="button"
              onClick={handleBackToTop}
              className="inline-flex items-center gap-1.5 font-cinzel text-xs font-semibold text-[#e8d7a7]/90 transition-colors duration-200 hover:text-[#fff5db] cursor-pointer uppercase"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Multi-Column Grid: Filling the empty space purposefully */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          
          {/* Column 1: Festival Overview (4 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <h4 className="font-cinzel text-xs font-bold tracking-[0.25em] text-[#d4af37] uppercase">
              The Festival
            </h4>
            <div className="flex flex-col gap-1">
              <span className="font-cinzel text-base font-semibold text-[#fde9cf]">
                27 — 28 Nov, 2026
              </span>
              <span className="text-xs sm:text-[13px] text-[#fcd6cf]/85">
                Rishihood University • Sonipat, Delhi NCR
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#fcd6cf]/75 leading-relaxed max-w-sm mt-1">
              Rishihood University’s flagship annual cultural extravaganza celebrating the timeless folk
              traditions, royal grandeur, performing arts, and creative youth spirit of Rajasthan.
            </p>
            <div className="pt-2">
              <span className="inline-block font-cinzel text-[11px] font-medium tracking-wider text-[#d4af37]/90 px-3 py-1 rounded-full border border-[#d4af37]/30 bg-[#25091a]/70">
                2 Days • 25+ Events • Live Pronites
              </span>
            </div>
          </div>

          {/* Column 2: Explore Buttons (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h4 className="font-cinzel text-xs font-bold tracking-[0.25em] text-[#d4af37] uppercase">
              Explore
            </h4>
            <div className="flex flex-col gap-2 pt-0.5">
              {EXPLORE_BUTTONS.map((button) => (
                <a
                  key={button.label}
                  href={button.href}
                  onClick={(e) => handleScrollTo(e, button.href)}
                  className="inline-flex items-center justify-between px-3.5 py-1.5 rounded-full border border-[#d4af37]/30 bg-[#25091a]/70 font-cinzel text-xs font-semibold tracking-wider text-[#e8d7a7] hover:border-[#d4af37] hover:bg-[#d4af37]/20 hover:text-[#fff5db] transition-all duration-200 group"
                >
                  <span>{button.label}</span>
                  <span className="text-[#d4af37]/60 group-hover:text-[#d4af37] transition-colors text-[11px]">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Column 3: Reach Out & Connect (3 cols) */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="font-cinzel text-xs font-bold tracking-[0.25em] text-[#d4af37] uppercase">
              Connect
            </h4>
            
            <div className="flex flex-col gap-1.5 text-xs sm:text-[13px] text-[#fcd6cf]/80">
              <span className="text-[#fcd6cf]/90 font-medium">Inquiries & Partnerships:</span>
              <a
                href="mailto:damru@rishihood.edu.in"
                className="hover:text-[#f0784e] transition-colors truncate"
              >
                damru@rishihood.edu.in
              </a>
              <a
                href="tel:+919667216931"
                className="hover:text-[#f0784e] transition-colors mt-0.5"
              >
                +91 96672 16931
              </a>
            </div>

            {/* Social Links */}
            <div className="flex flex-col gap-2 pt-2">
              <span className="font-cinzel text-[11px] text-[#d4af37]/80 uppercase tracking-wider">
                Follow The Beat
              </span>
              <div className="flex items-center gap-4 text-[#e8d7a7]/85">
                <a
                  href="https://www.instagram.com/damru.fest/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex items-center gap-1.5 font-cinzel text-xs text-[#e8d7a7]/80 hover:text-[#fff5db] transition-colors group"
                >
                  <InstagramIcon className="h-4 w-4 transition-transform group-hover:scale-110" />
                  <span>Instagram</span>
                </a>
                <a
                  href="https://www.youtube.com/@rishihooduniversity"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="flex items-center gap-1.5 font-cinzel text-xs text-[#e8d7a7]/80 hover:text-[#fff5db] transition-colors group"
                >
                  <YoutubeIcon className="h-4 w-4 transition-transform group-hover:scale-110" />
                  <span>YouTube</span>
                </a>
              </div>
            </div>
          </div>

        </div>

        {/* Heritage Motto Bar */}
        <div className="flex items-center justify-center gap-3 pt-2 text-[#d4af37]/60">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#d4af37]/40" />
          <Star className="h-2.5 w-2.5 text-[#d4af37]/70" />
          <span className="font-cinzel text-[10.5px] sm:text-[11px] tracking-[0.25em] text-[#d4af37]/75 uppercase text-center">
            Rajasthan’s Royal Splendour • Celebrating Culture & Youth
          </span>
          <Star className="h-2.5 w-2.5 text-[#d4af37]/70" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#d4af37]/40" />
        </div>

        {/* Bottom Line: Copyright & Location */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#d4af37]/20 font-cinzel text-xs text-[#e8d7a7]/65 text-center sm:text-left">
          <span>
            © 2026 Damru Cultural Festival • Rishihood University
          </span>
          <span className="text-[#e8d7a7]/50 tracking-wider">
            Sonipat, Delhi NCR, India
          </span>
        </div>

      </div>
    </footer>
  );
}
