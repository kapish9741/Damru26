"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, ExternalLink, X, CheckCircle2, Gift } from "lucide-react";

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

  // Feedback Modal State for "Want to win exciting goodies?"
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackData, setFeedbackData] = useState({
    name: "",
    email: "",
    college: "",
    rating: "5",
    message: "",
  });
  const [feedbackStatus, setFeedbackStatus] = useState<"idle" | "sending" | "sent">("idle");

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

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackData.name || !feedbackData.email) return;
    setFeedbackStatus("sending");
    setTimeout(() => {
      setFeedbackStatus("sent");
      setTimeout(() => {
        setFeedbackStatus("idle");
        setIsFeedbackOpen(false);
        setFeedbackData({ name: "", email: "", college: "", rating: "5", message: "" });
      }, 2500);
    }, 800);
  };

  return (
    <section
      id="contact"
      className="relative w-full overflow-hidden bg-[#240808] text-[#fff8f0] flex flex-col justify-center py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8 selection:bg-[#ffd16b] selection:text-[#2c0409]"
    >
      {/* Background image: bikaner bg.png with lightened, vibrant ambient overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/bikaner%20bg.png"
          alt="Bikaner Palace Heritage"
          className="w-full h-full object-cover object-center filter brightness-[0.96] contrast-[1.02] saturate-[1.05]"
          draggable={false}
        />
        {/* Soft, gentle overlays that keep the sunset warm and illuminated while preserving readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c0607]/45 via-transparent to-[#120204]/60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(24,5,6,0.25)_75%,rgba(14,2,3,0.55)_100%)]" />
      </div>

      {/* Main Content Container matching structural layout of reference */}
      <div className="relative z-10 mx-auto w-full max-w-6xl flex flex-col gap-14 sm:gap-16 md:gap-20">
        
        {/* ========================================================================= */}
        {/* 1. HEADER SECTION */}
        {/* ========================================================================= */}
        <div className="flex flex-col items-center text-center">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 text-[#ffd16b] opacity-95 mb-3 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            <span className="h-[1px] w-6 sm:w-12 bg-gradient-to-r from-transparent to-[#ffd16b]" />
            <span className="font-cinzel text-[11px] sm:text-[12px] font-bold tracking-[0.35em] uppercase text-[#ffd16b]">
              GET IN TOUCH
            </span>
            <span className="h-[1px] w-6 sm:w-12 bg-gradient-to-l from-transparent to-[#ffd16b]" />
          </div>

          {/* Heading with new ornate royal font (Cinzel Decorative) */}
          <h2 className="font-cinzel-decorative text-[clamp(32px,5.8vw,64px)] font-bold tracking-[0.04em] leading-tight text-[#fff8eb] [text-shadow:0_3px_14px_rgba(0,0,0,0.85),0_6px_28px_rgba(0,0,0,0.7)]">
            CONTACT <span className="text-[#ffd16b] [text-shadow:0_0_24px_rgba(255,209,107,0.5),0_3px_14px_rgba(0,0,0,0.85)]">US</span>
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
              LET&apos;S <span className="text-[#ffd16b]">CONNECT</span>
            </h3>

            {/* Contact Details List */}
            <div className="flex flex-col gap-5 sm:gap-6">
              
              {/* Item 1: Email */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ffd16b]/40 bg-[#1e0208]/90 text-[#ffd16b] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Mail className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[14px] sm:text-[15px] font-bold text-[#fff8eb]">
                    Email
                  </span>
                  <a
                    href="mailto:damru@rishihood.edu.in"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#ffd16b] transition-colors truncate"
                  >
                    damru@rishihood.edu.in
                  </a>
                  <a
                    href="mailto:support@rishihood.edu.in"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#ffd16b] transition-colors truncate"
                  >
                    support@rishihood.edu.in
                  </a>
                </div>
              </div>

              {/* Item 2: Phone */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ffd16b]/40 bg-[#1e0208]/90 text-[#ffd16b] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Phone className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[14px] sm:text-[15px] font-bold text-[#fff8eb]">
                    Phone
                  </span>
                  <a
                    href="tel:+919667216931"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#ffd16b] transition-colors"
                  >
                    +91 96672 16931
                  </a>
                  <a
                    href="tel:+919608026882"
                    className="font-serif text-[13px] sm:text-[14px] text-[#fcd6cf]/85 hover:text-[#ffd16b] transition-colors"
                  >
                    +91 96080 26882
                  </a>
                </div>
              </div>

              {/* Item 3: Location */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#ffd16b]/40 bg-[#1e0208]/90 text-[#ffd16b] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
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
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ffd16b]/40 bg-[#1e0208]/90 text-[#ffd16b] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#ffd16b] hover:bg-[#320610] hover:scale-105"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                  <a
                    href="https://www.youtube.com/@rishihooduniversity"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ffd16b]/40 bg-[#1e0208]/90 text-[#ffd16b] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#ffd16b] hover:bg-[#320610] hover:scale-105"
                  >
                    <YoutubeIcon className="h-5 w-5" />
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: SEND A MESSAGE (Card Form) */}
          <div className="lg:col-span-7 flex flex-col rounded-2xl border border-[#ffd16b]/35 bg-[#1b0308]/75 p-6 sm:p-8 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
            <h3 className="font-cinzel-decorative text-[22px] sm:text-[26px] font-bold tracking-wide text-[#fff8eb] mb-6">
              SEND A <span className="text-[#ffd16b]">MESSAGE</span>
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-5">
              {/* Field 1: NAME */}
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
                  placeholder="Your Name"
                  className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104]/85 px-4 py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50"
                />
              </div>

              {/* Field 2: EMAIL */}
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
                  placeholder="your@email.com"
                  className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104]/85 px-4 py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50"
                />
              </div>

              {/* Field 3: SUBJECT */}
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
                  placeholder="How can we help?"
                  className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104]/85 px-4 py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50"
                />
              </div>

              {/* Field 4: MESSAGE */}
              <div>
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
                  placeholder="Your message..."
                  className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104]/85 px-4 py-3 text-[14px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#ffd16b] focus:outline-none focus:ring-1 focus:ring-[#ffd16b]/50 resize-none min-h-[110px]"
                />
              </div>

              {/* Action Button: SEND MESSAGE */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#ffd16b] via-[#ff9b44] to-[#ffd16b] py-3.5 sm:py-4 font-cinzel text-[12px] sm:text-[13px] font-bold tracking-[0.22em] text-[#2c0409] shadow-[0_4px_20px_rgba(255,155,68,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_28px_rgba(255,209,107,0.45)] active:scale-[0.99] disabled:opacity-75 disabled:cursor-not-allowed uppercase cursor-pointer"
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
                  <p className="mt-2.5 text-center text-xs font-serif italic text-[#ffd16b]">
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
            FIND <span className="text-[#ffd16b] [text-shadow:0_0_20px_rgba(255,209,107,0.5),0_3px_14px_rgba(0,0,0,0.85)]">US</span>
          </h3>

          <div className="relative w-full rounded-2xl overflow-hidden border border-[#ffd16b]/35 bg-[#1b0308]/75 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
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
                className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-lg border border-[#ffd16b]/45 bg-[#1a0207]/90 px-3.5 py-1.5 text-[11px] sm:text-[12px] font-cinzel font-bold text-[#ffd16b] shadow-lg backdrop-blur-md transition-all duration-200 hover:bg-[#320610] hover:border-[#ffd16b]"
              >
                <span>Open in Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. BOTTOM SECTION: WANT TO WIN EXCITING GOODIES? */}
        {/* ========================================================================= */}
        <div className="flex flex-col items-center text-center gap-3.5 pt-2 pb-6">
          <h3 className="font-cinzel-decorative text-[24px] sm:text-[30px] md:text-[34px] font-bold tracking-wide text-[#fff8eb] [text-shadow:0_3px_14px_rgba(0,0,0,0.85)]">
            Want to win <span className="text-[#ffd16b] [text-shadow:0_0_20px_rgba(255,209,107,0.5),0_3px_14px_rgba(0,0,0,0.85)]">exciting goodies?</span>
          </h3>

          <p className="font-cinzel text-[13px] sm:text-[15px] text-[#fff8eb] max-w-lg leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            Fill out the feedback form below and we&apos;ll get back to you as soon as possible.
          </p>

          <div className="w-full max-w-xl mt-3">
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(true)}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#ffd16b] via-[#ff9b44] to-[#ffd16b] py-3.5 sm:py-4 font-cinzel text-[12px] sm:text-[13px] font-bold tracking-[0.22em] text-[#2c0409] shadow-[0_4px_24px_rgba(255,155,68,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_30px_rgba(255,209,107,0.5)] active:scale-[0.99] uppercase cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>SUBMIT FORM</span>
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. FEEDBACK / GOODIES MODAL DIALOG */}
      {/* ========================================================================= */}
      {isFeedbackOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg rounded-2xl border border-[#ffd16b]/40 bg-[#1e0308] p-6 sm:p-8 text-[#fff8eb] shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
            
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(false)}
              className="absolute top-4 right-4 rounded-full border border-[#ffd16b]/30 p-1.5 text-[#ffd16b] hover:bg-[#340711] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-2 text-[#ffd16b] mb-1">
              <Gift className="h-5 w-5" />
              <span className="font-cinzel text-xs font-bold tracking-[0.25em] uppercase">
                FEST FEEDBACK &amp; REWARDS
              </span>
            </div>
            
            <h4 className="font-cinzel-decorative text-[22px] sm:text-[26px] font-bold text-[#fff8eb] mb-2">
              Claim Your Goodies
            </h4>
            <p className="font-serif text-xs sm:text-sm text-[#fcd6cf]/80 mb-5">
              Share your thoughts on Damru &apos;26 to participate in our lucky merchandise giveaway!
            </p>

            {feedbackStatus === "sent" ? (
              <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
                <CheckCircle2 className="h-12 w-12 text-[#ffd16b] animate-bounce" />
                <h5 className="font-cinzel text-lg font-bold text-[#ffd16b]">
                  Feedback Submitted!
                </h5>
                <p className="font-serif text-sm text-[#fff8eb]/90">
                  Thank you! You have been entered into the exclusive Damru goodies draw.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="flex flex-col gap-3.5">
                <div>
                  <label className="block font-cinzel text-[10px] font-bold tracking-wider text-[#ffd16b] uppercase mb-1">
                    YOUR NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={feedbackData.name}
                    onChange={(e) => setFeedbackData({ ...feedbackData, name: e.target.value })}
                    placeholder="E.g. Aaditya Sharma"
                    className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104] px-3.5 py-2.5 text-sm font-serif text-[#fff8eb] focus:border-[#ffd16b] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-cinzel text-[10px] font-bold tracking-wider text-[#ffd16b] uppercase mb-1">
                    EMAIL / PHONE
                  </label>
                  <input
                    type="text"
                    required
                    value={feedbackData.email}
                    onChange={(e) => setFeedbackData({ ...feedbackData, email: e.target.value })}
                    placeholder="aaditya@example.com / +91 ..."
                    className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104] px-3.5 py-2.5 text-sm font-serif text-[#fff8eb] focus:border-[#ffd16b] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-cinzel text-[10px] font-bold tracking-wider text-[#ffd16b] uppercase mb-1">
                    COLLEGE / INSTITUTION
                  </label>
                  <input
                    type="text"
                    value={feedbackData.college}
                    onChange={(e) => setFeedbackData({ ...feedbackData, college: e.target.value })}
                    placeholder="Your university or college name"
                    className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104] px-3.5 py-2.5 text-sm font-serif text-[#fff8eb] focus:border-[#ffd16b] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-cinzel text-[10px] font-bold tracking-wider text-[#ffd16b] uppercase mb-1">
                    FEEDBACK OR SUGGESTIONS
                  </label>
                  <textarea
                    rows={3}
                    value={feedbackData.message}
                    onChange={(e) => setFeedbackData({ ...feedbackData, message: e.target.value })}
                    placeholder="What did you enjoy most, or what would you like to see next?"
                    className="w-full rounded-lg border border-[#ffd16b]/25 bg-[#120104] px-3.5 py-2.5 text-sm font-serif text-[#fff8eb] focus:border-[#ffd16b] focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={feedbackStatus === "sending"}
                    className="w-full rounded-lg bg-gradient-to-r from-[#ffd16b] via-[#ff9b44] to-[#ffd16b] py-3 font-cinzel text-xs font-bold tracking-wider text-[#2c0409] hover:brightness-110 uppercase cursor-pointer"
                  >
                    {feedbackStatus === "sending" ? "SUBMITTING..." : "SUBMIT FEEDBACK & ENTER DRAW"}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </section>
  );
}
