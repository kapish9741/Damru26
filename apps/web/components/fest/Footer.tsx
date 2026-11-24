"use client";

import { r2 } from "@/lib/r2";
import AvifImage from "@/components/ui/AvifImage";
import React from "react";
import { useAfterFirstScreen } from "@/lib/use-after-first-screen";
import { Mail, MapPin, Phone } from "lucide-react";
import MapGame from "./MapGame";
import { FEST_DATES, LEGAL_ENTITY } from "@/lib/fest";
import { trackEvent } from "@/lib/analytics";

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


const MAP_EMBED_URL =
  "https://maps.google.com/maps?width=100%25&height=600&hl=en&q=Rishihood%20University%20Sonipat+(Rishihood%20University)&t=&z=14&ie=UTF8&iwloc=B&output=embed";

const ICON_BOX =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#1e0a0a]/90 text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)]";
const DETAIL_LABEL = "font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fcedcf]";
const DETAIL_LINK =
  "text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85 hover:text-[#d4af37] transition-colors break-words";
const SOCIAL_BUTTON =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4af37]/40 bg-[#1e0a0a]/90 text-[#d4af37] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#d4af37] hover:bg-[#2e0e0e] hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4af37]";

export default function Footer() {
  const sunset = useAfterFirstScreen(); // the big sunset picture waits for the first screen on a phone
  return (
    <footer
      id="footer"
      className="relative w-full overflow-hidden text-[#fcedcf] selection:bg-[#d4af37] selection:text-[#360202] pt-8 sm:pt-12 pb-6 sm:pb-8"
    >
      {/* No background of its own: the page wrapper's gradient runs on from the gallery. Only the palace skyline
          is drawn here, faded in from the top so it never starts on a hard edge. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        {/* Sunset panoramic landscape spanning 100% edge-to-edge across the entire footer */}
        <div className="absolute inset-0 w-full h-full opacity-40 [mask-image:linear-gradient(to_bottom,transparent_0%,#000_38%)]">
          <AvifImage
            loading={sunset ? "eager" : "lazy"} fetchPriority="low"
            src={sunset ? "/assets/SUNSETFOOTER.webp" : undefined}
            alt=""
            width={1983}
            height={793}
            draggable={false}
            style={{ objectPosition: "center 25%" }}
            className="w-full h-full object-cover filter contrast-[1.05] brightness-[1.08] [@media(hover:none)_and_(pointer:coarse)]:filter-none"
          />
        </div>

        {/* Subtle ambient lighting blend for text contrast; starts clear so the top matches the gallery above */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#140505]/50 to-[#140505]/80" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8 lg:px-12 flex flex-col gap-10 sm:gap-14">
        <h2 className="sr-only">Contact and Festival Location</h2>
        {/* Row 1: Let's Connect + Find Us. The navbar's "Contact" link lands here. */}
        <div
          id="contact"
          className="scroll-mt-[var(--nav-h,0px)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* Left: Let's Connect */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <h3 className="font-cinzel-decorative text-[24px] sm:text-[28px] font-bold tracking-wide text-[#fcedcf]">
              LET&apos;S <span className="text-[#d4af37]">CONNECT</span>
            </h3>

            <div className="flex flex-col gap-4 sm:gap-5">
              {/* Email */}
              <div className="flex items-start gap-3.5">
                <div className={ICON_BOX}>
                  <Mail className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className={DETAIL_LABEL}>Email</span>
                  <a
                    href="mailto:damru@rishihood.edu.in"
                    onClick={() => trackEvent("contact_click", { method: "email" })}
                    className={DETAIL_LINK}
                  >
                    damru@rishihood.edu.in
                  </a>
                  <a
                    href="mailto:support@rishihood.edu.in"
                    onClick={() => trackEvent("contact_click", { method: "email" })}
                    className={DETAIL_LINK}
                  >
                    support@rishihood.edu.in
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3.5">
                <div className={ICON_BOX}>
                  <Phone className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className={DETAIL_LABEL}>Phone</span>
                  <a
                    href="tel:+919058407811"
                    onClick={() => trackEvent("contact_click", { method: "phone" })}
                    className={DETAIL_LINK}
                  >
                    +91 90584 07811
                  </a>
                  <a
                    href="tel:+919667216931"
                    onClick={() => trackEvent("contact_click", { method: "phone" })}
                    className={DETAIL_LINK}
                  >
                    +91 96672 16931
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-3.5">
                <div className={ICON_BOX}>
                  <MapPin className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className={DETAIL_LABEL}>Location</span>
                  <span className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85">
                    Rishihood University, Sonipat, Delhi NCR, Haryana, India - 131021
                  </span>
                </div>
              </div>

              {/* Follow Us */}
              <div className="flex flex-col gap-2 pt-1">
                <span className="font-cinzel text-[12.5px] sm:text-[13.5px] font-bold tracking-wider text-[#fcedcf]">
                  Follow Us
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://www.instagram.com/damru.fest/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    onClick={() => trackEvent("instagram_click", { link_location: "footer" })}
                    className={SOCIAL_BUTTON}
                  >
                    <InstagramIcon className="h-4.5 w-4.5" />
                  </a>
                  <a
                    href="https://www.youtube.com/@Rishihood"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className={SOCIAL_BUTTON}
                  >
                    <YoutubeIcon className="h-4.5 w-4.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Find Us (embedded map) */}
          <div className="lg:col-span-7 flex flex-col gap-3.5 min-w-0">
            <h3 className="font-cinzel-decorative text-[24px] sm:text-[28px] font-bold tracking-wide text-[#fcedcf]">
              FIND <span className="text-[#d4af37]">US</span>
            </h3>

            <div className="relative w-full rounded-2xl overflow-hidden border border-[#d4af37]/30 bg-[#1a0808]/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
              <div
                className="relative w-full h-[280px] sm:h-[320px] md:h-[360px] rounded-xl overflow-hidden group"
                style={{ transform: "translateZ(0)" }}
              >
                <iframe
                  title="Rishihood University Map Location"
                  src={MAP_EMBED_URL}
                  className="w-full h-full border-0 filter contrast-[1.15] brightness-[0.85] invert-[0.92] hue-rotate-[180deg] saturate-[0.75] transition-opacity duration-300"
                  loading="lazy"
                />

              </div>
            </div>

            {/* the Fest Ride campus game, opened full screen over the site */}
            <MapGame />
          </div>
        </div>

        {/* Row 2: the logo and The Festival */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-12 pt-8 border-t border-[#d4af37]/20">
          <div className="flex flex-col items-center gap-2 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              loading="lazy"
              src={r2("/assets/Group 1.svg")}
              alt="Damru '26"
              width={4968}
              height={2701}
              draggable={false}
              className="h-14 sm:h-16 w-auto shrink-0 object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              loading="lazy"
              src={r2("/assets/rishihood-logo.webp")}
              alt="Rishihood University"
              width={2061}
              height={763}
              draggable={false}
              className="h-14 sm:h-16 w-auto shrink-0 object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
            />
          </div>

          <div className="flex flex-col gap-3 text-center md:text-left">
            <h4 className="font-cinzel text-xs font-bold tracking-[0.25em] text-[#d4af37] uppercase">
              The Festival
            </h4>
            <div className="flex flex-col gap-1">
              <span className="font-cinzel text-base font-semibold text-[#fde9cf]">{FEST_DATES.footerDates}</span>
              <span className="text-xs sm:text-[13px] text-[#fcd6cf]/85">
                Rishihood University • Sonipat, Delhi NCR
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#fcd6cf]/75 leading-relaxed max-w-xl">
              Rishihood University’s flagship annual cultural extravaganza celebrating the timeless folk
              traditions, royal grandeur, performing arts, and creative youth spirit of Rajasthan.
            </p>
            {/* a full page load on purpose, like the Events link: the home page's intro scripts only run on a real load */}
            <div className="mt-1 flex flex-wrap items-center justify-center md:justify-start gap-4">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/about"
                className="inline-flex items-center gap-1.5 font-cinzel text-xs font-bold tracking-[0.2em] text-[#d4af37] uppercase transition-colors hover:text-[#fff5db] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
              >
                About Damru &amp; the team <span aria-hidden="true">→</span>
              </a>
              <span className="text-[#d4af37]/40 hidden sm:inline">•</span>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/timeline"
                className="inline-flex items-center gap-1.5 font-cinzel text-xs font-bold tracking-[0.2em] text-[#f5d77f] uppercase transition-colors hover:text-[#fff5db] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4af37]"
              >
                Sands of Time · Timeline <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Heritage Motto Bar */}
        <div className="flex items-center justify-center gap-3 pt-2 text-[#d4af37]/60">
          <span className="hidden sm:block h-px w-12 bg-gradient-to-r from-transparent to-[#d4af37]/40" />
          <Star className="h-2.5 w-2.5 text-[#d4af37]/70" />
          <span className="font-cinzel text-[10.5px] sm:text-[11px] tracking-[0.25em] text-[#d4af37]/75 uppercase text-center">
            Celebrating Culture & Youth
          </span>
          <Star className="h-2.5 w-2.5 text-[#d4af37]/70" />
          <span className="hidden sm:block h-px w-12 bg-gradient-to-l from-transparent to-[#d4af37]/40" />
        </div>

        {/* the legal name and contact the passes are sold under */}
        <p className="text-center text-[11.5px] sm:text-xs leading-relaxed text-[#e8d7a7]/70">
          <span className="font-cinzel tracking-wider">Legal name:</span> {LEGAL_ENTITY.name} ·{" "}
          <a href={`mailto:${LEGAL_ENTITY.email}`} className="break-all transition-colors hover:text-[#fff5db]">
            {LEGAL_ENTITY.email}
          </a>{" "}
          ·{" "}
          <a href={`tel:${LEGAL_ENTITY.tel}`} className="whitespace-nowrap transition-colors hover:text-[#fff5db]">
            {LEGAL_ENTITY.phone}
          </a>
        </p>

        {/* Bottom Line: Copyright & Location */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#d4af37]/20 font-cinzel text-xs text-[#e8d7a7]/65 text-center sm:text-left">
          <span>© 2026 Damru Cultural Festival • Rishihood University</span>
          <nav aria-label="Policies" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/terms" className="transition-colors hover:text-[#fff5db]">
              Terms &amp; Conditions
            </a>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/refund-policy" className="transition-colors hover:text-[#fff5db]">
              Refunds &amp; Cancellations
            </a>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/privacy" className="transition-colors hover:text-[#fff5db]">
              Privacy Policy
            </a>
          </nav>
          <span className="text-[#e8d7a7]/50 tracking-wider">Sonipat, Delhi NCR, India</span>
        </div>
      </div>
    </footer>
  );
}
