"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, ExternalLink } from "lucide-react";

function InstagramIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      stroke="currentColor"
      strokeWidth="1.8"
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

function YoutubeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      stroke="currentColor"
      strokeWidth="1.8"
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

const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=Rishihood%20University%20NH44%2C%20Chowk%2C%20Bahalgarh%2C%20Sonipat%2C%20Kishora%2C%20Haryana%20131021%2C%20India";

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setStatus("sending");
    setTimeout(() => {
      setStatus("sent");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus("idle"), 4000);
    }, 900);
  };

  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden bg-[#2b0e22] text-[#fff8f0] flex flex-col justify-center py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8 selection:bg-[#f0784e] selection:text-[#fff8eb]"
    >
      {/* Background image: image copy 4.png with responsive cover and high-fidelity ambient overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/assets/image%20copy%204.png"
          alt="Rajasthani Sunset Heritage"
          className="w-full h-full object-cover object-bottom filter brightness-[0.98] contrast-[1.02]"
          draggable={false}
        />
        {/* Soft, gentle overlays that keep the sunset warm and illuminated while preserving readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2a0c20]/40 via-transparent to-[#18040f]/50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(38,10,26,0.22)_75%,rgba(18,3,12,0.48)_100%)]" />
      </div>

      {/* Main Content Container matching structural layout of reference */}
      <div className="relative z-10 mx-auto w-full max-w-6xl flex flex-col gap-14 sm:gap-16 md:gap-20">
        
        {/* ========================================================================= */}
        {/* 1. HEADER SECTION */}
        {/* ========================================================================= */}
        <div className="flex flex-col items-center text-center">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 text-[#f0784e] opacity-95 mb-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            <span className="h-[1px] w-6 sm:w-12 bg-gradient-to-r from-transparent to-[#f0784e]" />
            <span className="font-cinzel text-[11px] sm:text-[12px] font-bold tracking-[0.35em] uppercase text-[#f0784e]">
              GET IN TOUCH
            </span>
            <span className="h-[1px] w-6 sm:w-12 bg-gradient-to-l from-transparent to-[#f0784e]" />
          </div>

          {/* Heading with Events Rozha One font, matching size, and heritage 3D shadow effect */}
          <h2 className="font-rozha text-[clamp(38px,6.5vh,58px)] leading-none tracking-[0.02em] text-[#fde9cf] uppercase [text-shadow:3px_3px_0_#c24b22,6px_6px_0_rgba(24,4,6,0.85)] md:text-[clamp(64px,10vh,104px)] md:[text-shadow:4px_4px_0_#c24b22,7px_7px_0_rgba(24,4,6,0.85)]">
            CONTACT US
          </h2>

          {/* Subtitle */}
          <p className="mt-3.5 font-cinzel text-[13px] sm:text-[15px] text-[#fff8eb] max-w-xl leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            Have questions about our events? Want to partner with us? We&apos;d love to hear from you.
          </p>
        </div>

        {/* ========================================================================= */}
        {/* 2. TWO-COLUMN GRID: LET'S CONNECT (Left) & SEND A MESSAGE (Right) */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT COLUMN: LET'S CONNECT */}
          <div className="lg:col-span-5 flex flex-col gap-6 sm:gap-7">
            <h3 className="font-cinzel-decorative text-[26px] sm:text-[30px] font-bold tracking-wide text-[#fff8eb]">
              LET&apos;S <span className="text-[#f0784e]">CONNECT</span>
            </h3>

            {/* Contact Details List */}
            <div className="flex flex-col gap-5 sm:gap-6">
              
              {/* Item 1: Email */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Mail className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[14px] sm:text-[15px] font-bold text-[#fff8eb]">
                    Email
                  </span>
                  <a
                    href="mailto:damru@rishihood.edu.in"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors truncate"
                  >
                    damru@rishihood.edu.in
                  </a>
                  <a
                    href="mailto:support@rishihood.edu.in"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors truncate"
                  >
                    support@rishihood.edu.in
                  </a>
                </div>
              </div>

              {/* Item 2: Phone */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Phone className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[14px] sm:text-[15px] font-bold text-[#fff8eb]">
                    Phone
                  </span>
                  <a
                    href="tel:+919667216931"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors"
                  >
                    +91 96672 16931
                  </a>
                  <a
                    href="tel:+919608026882"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors"
                  >
                    +91 96080 26882
                  </a>
                </div>
              </div>

              {/* Item 3: Location */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <MapPin className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[14px] sm:text-[15px] font-bold text-[#fff8eb]">
                    Location
                  </span>
                  <span className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85">
                    Rishihood University, Sonipat
                  </span>
                  <span className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85">
                    Delhi NCR, Haryana, India - 131021
                  </span>
                </div>
              </div>

              {/* Follow Us */}
              <div className="flex flex-col gap-2.5 pt-2">
                <span className="font-cinzel text-[13px] sm:text-[14px] font-bold tracking-wider text-[#fff8eb]">
                  Follow Us
                </span>
                <div className="flex items-center gap-3">
                  <a
                    href="https://www.instagram.com/damru.fest/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#f0784e] hover:bg-[#380e28] hover:scale-105"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                  <a
                    href="https://www.youtube.com/@rishihooduniversity"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#f0784e] hover:bg-[#380e28] hover:scale-105"
                  >
                    <YoutubeIcon className="h-5 w-5" />
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: SEND A MESSAGE (Card Form) */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl border border-[#f0784e]/30 bg-[#230919]/80 p-5 sm:p-6 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
            <h3 className="font-cinzel-decorative text-[20px] sm:text-[24px] font-bold tracking-wide text-[#fff8eb] mb-4 sm:mb-5">
              SEND A <span className="text-[#f0784e]">MESSAGE</span>
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-3.5">
              {/* Field 1: NAME */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
                >
                  NAME
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#180410]/85 px-3.5 py-2.5 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/50"
                />
              </div>

              {/* Field 2: EMAIL */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
                >
                  EMAIL
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#180410]/85 px-3.5 py-2.5 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/50"
                />
              </div>

              {/* Field 3: SUBJECT */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
                >
                  SUBJECT
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="How can we help?"
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#180410]/85 px-3.5 py-2.5 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/50"
                />
              </div>

              {/* Field 4: MESSAGE */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
                >
                  MESSAGE
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Your message..."
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#180410]/85 px-3.5 py-2.5 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/50 resize-none min-h-[85px]"
                />
              </div>

              {/* Action Button: SEND MESSAGE */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f0784e] via-[#e85c2c] to-[#f0784e] py-3 font-cinzel text-[12px] sm:text-[13px] font-bold tracking-[0.22em] text-[#fff8eb] shadow-[0_4px_20px_rgba(240,120,78,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_28px_rgba(240,120,78,0.45)] active:scale-[0.99] disabled:opacity-75 disabled:cursor-not-allowed uppercase cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {status === "sending"
                      ? "SENDING..."
                      : status === "sent"
                        ? "MESSAGE SENT ✓"
                        : "SEND MESSAGE"}
                  </span>
                </button>
                {status === "sent" && (
                  <p className="mt-2.5 text-center text-xs font-serif italic text-[#f0784e]">
                    Thank you for reaching out! We will get back to you shortly.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. MIDDLE SECTION: FIND US (MAP) */}
        {/* ========================================================================= */}
        <div className="flex flex-col items-center gap-6 pt-4">
          <h3 className="font-cinzel-decorative text-[28px] sm:text-[34px] font-bold tracking-wide text-[#fff8eb] [text-shadow:0_3px_14px_rgba(0,0,0,0.85)]">
            FIND <span className="text-[#f0784e] [text-shadow:0_0_20px_rgba(240,120,78,0.5),0_3px_14px_rgba(0,0,0,0.85)]">US</span>
          </h3>

          <div className="relative w-full rounded-2xl overflow-hidden border border-[#f0784e]/30 bg-[#230919]/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
            <div className="relative w-full h-[320px] sm:h-[400px] md:h-[440px] rounded-xl overflow-hidden group">
              {/* Dark filter on Google Map to blend seamlessly with theme and match reference structure */}
              <iframe
                title="Rishihood University Map Location"
                src="https://maps.google.com/maps?width=100%25&height=600&hl=en&q=Rishihood%20University%20Sonipat+(Rishihood%20University)&t=&z=14&ie=UTF8&iwloc=B&output=embed"
                className="w-full h-full border-0 filter contrast-[1.15] brightness-[0.85] invert-[0.92] hue-rotate-[180deg] saturate-[0.75] transition-opacity duration-300"
                loading="lazy"
              />

              {/* Top-left Overlay Button: Open in Maps */}
              <a
                href={MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-lg border border-[#f0784e]/45 bg-[#25091a]/90 px-3.5 py-1.5 text-[11px] sm:text-[12px] font-cinzel font-bold text-[#f0784e] shadow-lg backdrop-blur-md transition-all duration-200 hover:bg-[#380e28] hover:border-[#f0784e]"
              >
                <span>Open in Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

      </div>

    </section>
  );
}
