"use client";

import React, { useState } from "react";
import { Mail, MapPin, ExternalLink } from "lucide-react";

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
      className="relative w-full min-h-[calc(100svh-var(--nav-h,54px))] overflow-hidden bg-[#481c08] text-[#fff8f0] flex flex-col justify-center py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 selection:bg-[#ffd16b] selection:text-[#2c0409]"
    >
      {/* Background image: image copy 3.png with ambient gradient overlay */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-95 filter brightness-[0.98] contrast-[1.02]"
        style={{ backgroundImage: "url('/assets/image%20copy%203.png')" }}
      />
      {/* Soft gradient vignetting for seamless depth */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 38%, rgba(45, 18, 6, 0.32) 72%, rgba(20, 7, 2, 0.72) 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2e1205]/40 via-transparent to-[#180802]/75" />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        {/* Header Block */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-10 md:mb-12">
          {/* Eyebrow with decorative lines */}
          <div className="flex items-center gap-3 text-[#ffd16b] opacity-90 mb-2.5">
            <span className="h-[1px] w-6 sm:w-12 bg-gradient-to-r from-transparent to-[#ffd16b]" />
            <span className="font-cinzel text-[11px] sm:text-[12px] font-semibold tracking-[0.35em] uppercase">
              GET IN TOUCH
            </span>
            <span className="h-[1px] w-6 sm:w-12 bg-gradient-to-l from-transparent to-[#ffd16b]" />
          </div>

          {/* Heading with Events Rozha One font and matching 3D block shadow effect */}
          <h2 className="font-rozha text-[clamp(34px,5.4vw,62px)] font-normal tracking-[0.02em] text-[#fff8eb] uppercase [text-shadow:3px_3px_0_#57210b,6px_6px_0_rgba(20,6,2,0.85),0_4px_22px_rgba(0,0,0,0.6)] md:[text-shadow:4px_4px_0_#57210b,7px_7px_0_rgba(20,6,2,0.85),0_6px_28px_rgba(0,0,0,0.7)] leading-tight">
            CONTACT US
          </h2>

          {/* Subtitle */}
          <div className="mt-3 sm:mt-4 font-serif text-[13.5px] sm:text-[15.5px] italic text-[#fcd6cf]/90 max-w-lg leading-relaxed">
            <p>Have a question, collaboration idea or just want to say hello?</p>
            <p>We&apos;d love to hear from you.</p>
          </div>
        </div>

        {/* Two-Column Grid: Left (Contact Cards + Map) & Right (Form) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 md:gap-7 items-stretch">
          {/* Left Column: 3 Contact Cards */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-4.5 justify-between">
            {/* Card 1: Email */}
            <a
              href="mailto:damru@rishihood.edu.in"
              className="group flex items-center gap-4 rounded-2xl border border-[#ffd16b]/25 bg-[#2b040e]/55 p-4 sm:p-5 backdrop-blur-md shadow-[0_8px_24px_rgba(30,2,8,0.45)] transition-all duration-300 hover:border-[#ffd16b]/60 hover:bg-[#380613]/70 hover:shadow-[0_8px_30px_rgba(255,209,107,0.22)] hover:-translate-y-0.5"
            >
              <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full border border-[#ffd16b]/40 bg-[#1e0208]/85 text-[#ffd16b] shadow-inner transition-transform duration-300 group-hover:scale-105">
                <Mail className="h-5 w-5 sm:h-5.5 sm:w-5.5" strokeWidth={1.8} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.25em] text-[#ffd16b] uppercase">
                  EMAIL
                </span>
                <span className="font-serif text-[14px] sm:text-[15.5px] text-[#fff8f0] truncate transition-colors group-hover:text-[#ffd16b]">
                  damru@rishihood.edu.in
                </span>
              </div>
            </a>

            {/* Card 2: Location + Embedded Map Preview */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#ffd16b]/25 bg-[#2b040e]/55 p-4 sm:p-5 backdrop-blur-md shadow-[0_8px_24px_rgba(30,2,8,0.45)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full border border-[#ffd16b]/40 bg-[#1e0208]/85 text-[#ffd16b] shadow-inner">
                  <MapPin className="h-5 w-5 sm:h-5.5 sm:w-5.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.25em] text-[#ffd16b] uppercase">
                    LOCATION
                  </span>
                  <span className="font-cinzel text-[14px] sm:text-[15.5px] font-semibold text-[#fff8f0] tracking-wide">
                    Rishihood University
                  </span>
                  <span className="font-serif text-[12px] sm:text-[13px] text-[#fcd6cf]">
                    Sonipat, Haryana, India
                  </span>
                </div>
              </div>

              {/* Map Container */}
              <div className="relative w-full h-[180px] sm:h-[195px] rounded-xl overflow-hidden border border-[#6e0f22]/60 group mt-1">
                <iframe
                  title="Rishihood University Map Preview"
                  src="https://maps.google.com/maps?width=100%25&height=600&hl=en&q=Rishihood%20University%20Sonipat+(Rishihood%20University)&t=&z=14&ie=UTF8&iwloc=B&output=embed"
                  className="w-full h-full border-0 pointer-events-none filter contrast-[1.08] saturate-[0.8] opacity-90 transition-opacity duration-300 group-hover:opacity-100"
                  loading="lazy"
                />

                {/* Clickable Map Overlay: opens exact user location link in new tab */}
                <a
                  href={MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 z-10 flex flex-col justify-between p-2.5 bg-gradient-to-t from-[#160106]/85 via-transparent to-[#160106]/45 transition-colors group-hover:bg-[#160106]/25 focus:outline-none"
                  aria-label="Open Rishihood University on Google Maps"
                >
                  <div className="flex justify-between items-start">
                    <span className="rounded bg-[#1e0208]/90 border border-[#ffd16b]/35 px-2 py-0.5 text-[10px] font-cinzel text-[#ffd16b] backdrop-blur-sm">
                      Rishihood University
                    </span>
                    <span className="rounded-full bg-[#1e0208]/90 border border-[#ffd16b]/40 p-1 text-[#ffd16b] shadow-sm backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="self-end">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1e0208]/90 border border-[#ffd16b]/40 px-2.5 py-1 text-[11px] font-cinzel font-bold text-[#fff8f0] shadow-md backdrop-blur-sm transition-all duration-200 group-hover:bg-[#340510] group-hover:border-[#ffd16b]">
                      <span>Open in Google Maps</span>
                      <ExternalLink className="h-3 w-3 text-[#ffd16b]" />
                    </span>
                  </div>
                </a>
              </div>
            </div>

            {/* Card 3: Instagram */}
            <a
              href="https://www.instagram.com/damru.fest/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-2xl border border-[#ffd16b]/25 bg-[#2b040e]/55 p-4 sm:p-5 backdrop-blur-md shadow-[0_8px_24px_rgba(30,2,8,0.45)] transition-all duration-300 hover:border-[#ffd16b]/60 hover:bg-[#380613]/70 hover:shadow-[0_8px_30px_rgba(255,209,107,0.22)] hover:-translate-y-0.5"
            >
              <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full border border-[#ffd16b]/40 bg-[#1e0208]/85 text-[#ffd16b] shadow-inner transition-transform duration-300 group-hover:scale-105">
                <InstagramIcon className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.25em] text-[#ffd16b] uppercase">
                  INSTAGRAM
                </span>
                <span className="font-serif text-[14px] sm:text-[15.5px] text-[#fff8f0] truncate transition-colors group-hover:text-[#ffd16b]">
                  damru.fest
                </span>
              </div>
            </a>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl border border-[#ffd16b]/25 bg-[#2b040e]/55 p-5 sm:p-7 md:p-8 backdrop-blur-md shadow-[0_8px_28px_rgba(30,2,8,0.45)]">
            <form onSubmit={handleSubmit} className="flex flex-col justify-between h-full gap-4 sm:gap-5">
              {/* Row 1: Name and Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#ffd16b] uppercase mb-1.5"
                  >
                    NAME
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-[#6e0f22]/60 bg-[#160106]/75 px-3.5 py-2.5 sm:py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/40 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#ffd16b] uppercase mb-1.5"
                  >
                    EMAIL
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[#6e0f22]/60 bg-[#160106]/75 px-3.5 py-2.5 sm:py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/40 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50"
                  />
                </div>
              </div>

              {/* Row 2: Subject */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#ffd16b] uppercase mb-1.5"
                >
                  SUBJECT
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="What is this about?"
                  className="w-full rounded-lg border border-[#6e0f22]/60 bg-[#160106]/75 px-3.5 py-2.5 sm:py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/40 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50"
                />
              </div>

              {/* Row 3: Message */}
              <div className="flex-1 min-h-[120px] sm:min-h-[140px] flex flex-col">
                <label
                  htmlFor="contact-message"
                  className="block font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.24em] text-[#ffd16b] uppercase mb-1.5"
                >
                  MESSAGE
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Type your message here..."
                  className="w-full flex-1 min-h-[110px] sm:min-h-[130px] rounded-lg border border-[#6e0f22]/60 bg-[#160106]/75 px-3.5 py-2.5 sm:py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/40 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50 resize-none"
                />
              </div>

              {/* Row 4: Submit Button */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full rounded-lg bg-gradient-to-r from-[#ffd16b] via-[#ff9b44] to-[#ffd16b] py-3.5 sm:py-4 font-cinzel text-xs sm:text-[13px] font-bold tracking-[0.25em] text-[#2c0409] shadow-[0_4px_20px_rgba(255,155,68,0.35),inset_0_1px_0_rgba(255,255,255,0.5)] transition-all duration-200 hover:brightness-105 hover:shadow-[0_6px_28px_rgba(255,209,107,0.45)] active:scale-[0.99] disabled:opacity-75 disabled:cursor-not-allowed uppercase cursor-pointer"
                >
                  {status === "sending"
                    ? "SENDING..."
                    : status === "sent"
                      ? "MESSAGE SENT ✓"
                      : "SEND MESSAGE"}
                </button>
                {status === "sent" && (
                  <p className="mt-2.5 text-center text-xs font-serif italic text-[#ffd16b] animate-fade-in">
                    Thank you for reaching out! We will get back to you shortly.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
