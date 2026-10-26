"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { gsap } from "gsap";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  ExternalLink,
  ArrowLeft,
} from "lucide-react";
import { setSmoothScrollPaused } from "@/lib/smooth-scroll";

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
  const [isKnocking, setIsKnocking] = useState(false);

  const rootSectionRef = useRef<HTMLElement>(null);
  const pinnedWrapperRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const doorWorldRef = useRef<HTMLDivElement>(null);
  const doorFrameRef = useRef<HTMLDivElement>(null);
  const closedOverlayRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const leftShadeRef = useRef<HTMLDivElement>(null);
  const rightShadeRef = useRef<HTMLDivElement>(null);
  const formWrapperRef = useRef<HTMLDivElement>(null);
  const tapCueRef = useRef<HTMLButtonElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const interiorBackdropRef = useRef<HTMLDivElement>(null);

  const animStateRef = useRef<"closed" | "opening" | "open" | "closing">("closed");
  const isKnockingRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const timeoutsRef = useRef<number[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const knockAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    isKnockingRef.current = isKnocking;
  }, [isKnocking]);

  // Preload realistic door knock audio
  useEffect(() => {
    try {
      const audio = new Audio("/assets/door_knock.wav");
      audio.preload = "auto";
      knockAudioRef.current = audio;
    } catch {
      // Ignore
    }
  }, []);

  // Clean up timers & audio context on unmount
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
      setSmoothScrollPaused(false);
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Web Audio fallback synthesizer for realistic wooden knock
  const synthesizeKnock = useCallback(() => {
    try {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      const knockAt = (time: number, freq: number, gainVal: number) => {
        // 1. Knuckle strike transient click
        const bufferSize = Math.floor(ctx.sampleRate * 0.025);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.004));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setValueAtTime(freq * 1.6, time);
        noiseFilter.Q.setValueAtTime(2.2, time);
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(gainVal * 0.55, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start(time);

        // 2. Heavy wood body cavity resonance
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(freq * 2.2, time);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.75, time + 0.14);

        gain.gain.setValueAtTime(gainVal * 0.8, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc.start(time);
        osc.stop(time + 0.18);
      };

      const now = ctx.currentTime;
      knockAt(now + 0.005, 125, 0.9);
      knockAt(now + 0.205, 135, 1.0);
    } catch {
      // Graceful silent fallback
    }
  }, []);

  // Play knock audio
  const playKnockAudio = useCallback(() => {
    try {
      const audio = knockAudioRef.current || new Audio("/assets/door_knock.wav");
      audio.currentTime = 0;
      audio.volume = 1.0;
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => {
          synthesizeKnock();
        });
      }
    } catch {
      synthesizeKnock();
    }
  }, [synthesizeKnock]);

  // Open Door function
  const openDoor = useCallback((withKnock = false) => {
    if (animStateRef.current === "open" || isKnockingRef.current) return;

    if (withKnock) {
      setIsKnocking(true);
      playKnockAudio();

      if (doorFrameRef.current) {
        gsap.to(doorFrameRef.current, {
          x: 3.5,
          y: -1.5,
          duration: 0.04,
          repeat: 7,
          yoyo: true,
          ease: "sine.inOut",
          onComplete: () => {
            if (doorFrameRef.current) gsap.set(doorFrameRef.current, { x: 0, y: 0 });
          },
        });
      }

      const t = window.setTimeout(() => {
        setIsKnocking(false);
        animStateRef.current = "opening";
        setSmoothScrollPaused(true);
        document.body.style.overflow = "hidden";
        if (doorWorldRef.current) {
          doorWorldRef.current.style.pointerEvents = "none";
        }
        tlRef.current?.play();
      }, 340);
      timeoutsRef.current.push(t);
    } else {
      animStateRef.current = "opening";
      setSmoothScrollPaused(true);
      document.body.style.overflow = "hidden";
      if (doorWorldRef.current) {
        doorWorldRef.current.style.pointerEvents = "none";
      }
      tlRef.current?.play();
    }
  }, [playKnockAudio]);

  // Close Door function (reverses timeline without sound)
  const closeDoor = useCallback(() => {
    if (animStateRef.current === "closed" || isKnockingRef.current) return;
    animStateRef.current = "closing";
    if (footerRef.current) {
      footerRef.current.style.display = "";
    }
    if (formWrapperRef.current) {
      formWrapperRef.current.style.pointerEvents = "none";
      formWrapperRef.current.setAttribute("aria-hidden", "true");
    }
    tlRef.current?.reverse();
  }, []);

  // User click on door or "TAP TO KNOCK" button
  const handleKnock = useCallback(() => {
    if (animStateRef.current !== "closed" && animStateRef.current !== "closing") return;
    openDoor(true);
  }, [openDoor]);

  // Coordinated GSAP Timeline Setup
  useEffect(() => {
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = headerRef.current;
    const doorWorld = doorWorldRef.current;
    const closedOverlay = closedOverlayRef.current;
    const leftDoor = leftDoorRef.current;
    const rightDoor = rightDoorRef.current;
    const leftShade = leftShadeRef.current;
    const rightShade = rightShadeRef.current;
    const formWrapper = formWrapperRef.current;
    const tapCue = tapCueRef.current;
    const footer = footerRef.current;
    const interiorBackdrop = interiorBackdropRef.current;

    if (!doorWorld || !leftDoor || !rightDoor || !formWrapper) {
      return;
    }

    if (isReduced) {
      // Reduced motion: directly make form accessible and hide closed overlays
      gsap.set(doorWorld, { autoAlpha: 0 });
      gsap.set(formWrapper, { autoAlpha: 1, scale: 1, y: 0 });
      formWrapper.style.pointerEvents = "auto";
      formWrapper.setAttribute("aria-hidden", "false");
      animStateRef.current = "open";
      return;
    }

    const isMobile = window.innerWidth < 768;

    // Reset elements to pristine closed state (interior backdrop is completely hidden so zero black space)
    gsap.set(doorWorld, { scale: 1, autoAlpha: 1 });
    gsap.set(leftDoor, { rotateY: 0 });
    gsap.set(rightDoor, { rotateY: 0 });
    if (leftShade) gsap.set(leftShade, { opacity: 0 });
    if (rightShade) gsap.set(rightShade, { opacity: 0 });
    if (interiorBackdrop) gsap.set(interiorBackdrop, { autoAlpha: 0 });
    if (closedOverlay) gsap.set(closedOverlay, { autoAlpha: 1 });
    if (header) gsap.set(header, { autoAlpha: 1, y: 0 });
    gsap.set(formWrapper, { autoAlpha: 0, scale: 0.93, y: 18 });
    if (tapCue) gsap.set(tapCue, { autoAlpha: 1, y: 0 });
    if (footer) {
      footer.style.display = "";
      gsap.set(footer, { autoAlpha: 1 });
    }

    formWrapper.style.pointerEvents = "none";
    formWrapper.setAttribute("aria-hidden", "true");
    animStateRef.current = "closed";

    // Master Coordinated Animation Timeline
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "power2.inOut" },
      onStart: () => {
        setSmoothScrollPaused(true);
        document.body.style.overflow = "hidden";
        if (doorWorld) {
          doorWorld.style.pointerEvents = "none";
        }
        if (formWrapper) {
          formWrapper.style.pointerEvents = "none";
          formWrapper.setAttribute("aria-hidden", "true");
        }
      },
      onComplete: () => {
        animStateRef.current = "open";
        if (footerRef.current) {
          footerRef.current.style.display = "none";
        }
        if (formWrapper) {
          formWrapper.style.pointerEvents = "auto";
          formWrapper.setAttribute("aria-hidden", "false");
        }
      },
      onReverseComplete: () => {
        animStateRef.current = "closed";
        setSmoothScrollPaused(false);
        document.body.style.overflow = "";
        if (footerRef.current) {
          footerRef.current.style.display = "";
          gsap.set(footerRef.current, { autoAlpha: 1 });
        }
        if (interiorBackdrop) {
          gsap.set(interiorBackdrop, { autoAlpha: 0 });
        }
        if (doorWorld) {
          doorWorld.style.pointerEvents = "auto";
        }
        if (formWrapper) {
          formWrapper.style.pointerEvents = "none";
          formWrapper.setAttribute("aria-hidden", "true");
        }
      },
    });

    // =========================================================================
    // CO-ORDINATED REVERSIBLE TIMELINE PHASES:
    //
    // Phase 1 (0.00s - 0.65s): Doors open symmetrically outward from center seam.
    //   - Footer & spacer fade out (so inside the door, ONLY the form is visible!).
    //   - interiorBackdrop fades in behind opening door leaves.
    //   - tapCue & closedOverlay fade.
    //   - header drifts away.
    //   - leftDoor & rightDoor rotate outward in 3D (-92deg / 92deg).
    //   - Form remains strictly hidden (autoAlpha: 0).
    //
    // Phase 2 (0.65s - 1.30s): Camera zooms forward through doorway into interior.
    //   - doorWorld scales up diving through the arched doorway.
    //   - doorWorld dissolves as camera passes through threshold.
    //   - Form remains strictly hidden (autoAlpha: 0).
    //
    // Phase 3 (1.30s - 2.00s): Contact Us Form emerges in the royal sanctum.
    //   - Form smoothly fades in and scales to 1.
    //   - High-visibility "BACK" button and form fields accessible.
    //   - Page scrolling is completely locked so only the form is on screen.
    // =========================================================================

    // --- PHASE 1: Doors open from center seam, footer fades out, interior backdrop appears ---
    if (footer) {
      tl.to(footer, { autoAlpha: 0, duration: 0.25, ease: "power1.out" }, 0);
    }
    if (interiorBackdrop) {
      tl.to(interiorBackdrop, { autoAlpha: 1, duration: 0.35, ease: "power1.in" }, 0.10);
    }
    tl.to(tapCue, { autoAlpha: 0, y: -8, duration: 0.20, ease: "power1.out" }, 0)
      .to(closedOverlay, { autoAlpha: 0, duration: 0.15, ease: "power1.out" }, 0.05)
      .to(header, { autoAlpha: 0, y: -16, duration: 0.35, ease: "power1.out" }, 0.08)
      .to(leftDoor, { rotateY: -92, duration: 0.60, ease: "power2.inOut" }, 0.10)
      .to(rightDoor, { rotateY: 92, duration: 0.60, ease: "power2.inOut" }, 0.10)
      .to([leftShade, rightShade], { opacity: 0.85, duration: 0.50, ease: "power2.in" }, 0.12)

      // --- PHASE 2: Camera zooms forward through doorway into interior ---
      .to(doorWorld, { scale: isMobile ? 5.2 : 6.6, duration: 0.65, ease: "power2.in" }, 0.65)
      .to(doorWorld, { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, 1.05)

      // --- PHASE 3: Contact Form emerges in the royal sanctum ---
      .fromTo(
        formWrapper,
        { autoAlpha: 0, scale: 0.93, y: 18 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.70, ease: "power2.out" },
        1.30,
      );

    tlRef.current = tl;

    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, []);

  // Wheel and touch listeners for locked scroll inside door (door opens strictly via click)
  useEffect(() => {
    const el = pinnedWrapperRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (isKnockingRef.current) {
        e.preventDefault();
        return;
      }
      const state = animStateRef.current;

      // Inside the door: lock scroll completely so user is focused on the form
      if (state === "open" || state === "opening") {
        e.preventDefault();
      }
      // When closed: normal scrolling is preserved to view footer or previous sections.
      // Door opening via scroll is removed — ONLY click mechanism opens the door!
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isKnockingRef.current) return;
      const state = animStateRef.current;

      // Inside the door: lock touch scroll
      if (state === "open" || state === "opening") {
        if (e.cancelable) e.preventDefault();
      }
      // When closed: normal touch scrolling. Door opening via scroll is removed!
    };

    // Also listen at window level when open to lock any stray scrolling & support Escape key
    const handleWindowWheel = (e: WheelEvent) => {
      const state = animStateRef.current;
      if (state === "open" || state === "opening") {
        e.preventDefault();
      }
    };

    const handleWindowTouch = (e: TouchEvent) => {
      const state = animStateRef.current;
      if (state === "open" || state === "opening") {
        if (e.cancelable) e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && animStateRef.current === "open") {
        closeDoor();
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("wheel", handleWindowWheel, { passive: false });
    window.addEventListener("touchmove", handleWindowTouch, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("wheel", handleWindowWheel);
      window.removeEventListener("touchmove", handleWindowTouch);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeDoor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setStatus("sending");
    const sentTimer = window.setTimeout(() => {
      setStatus("sent");
      setFormData({ name: "", email: "", subject: "", message: "" });
      const resetTimer = window.setTimeout(() => setStatus("idle"), 4000);
      timeoutsRef.current.push(resetTimer);
    }, 900);
    timeoutsRef.current.push(sentTimer);
  };

  return (
    <section
      id="contact"
      ref={rootSectionRef}
      className="relative w-full overflow-x-clip bg-[#16040f] text-[#fff8f0] flex flex-col selection:bg-[#f0784e] selection:text-[#fff8eb]"
    >
      {/* Background image with gentle ambient overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/assets/image%20copy%204.png"
          alt="Rajasthani Sunset Heritage"
          className="w-full h-full object-cover object-bottom filter brightness-[0.92] contrast-[1.05]"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#200717]/85 via-[#180411]/75 to-[#0b0108]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(30,7,20,0.5)_75%,rgba(10,1,6,0.85)_100%)]" />
      </div>

      {/* ========================================================================= */}
      {/* SINGLE INITIAL VIEWPORT: HEADING + SPACE + COMPLETE CLOSED DOOR TOGETHER */}
      {/* Both heading and full door fit in the initial screen without scrolling!  */}
      {/* ========================================================================= */}
      <div
        ref={pinnedWrapperRef}
        className="relative w-full h-[calc(100vh-var(--nav-h,68px))] min-h-[500px] max-h-[1020px] flex flex-col items-center justify-between pt-2.5 sm:pt-4 pb-2.5 sm:pb-3 px-4 overflow-hidden"
      >
        {/* Golden radial ambient backlight behind the grand door */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-[radial-gradient(circle,rgba(240,120,78,0.22)_0%,rgba(194,75,34,0.12)_45%,transparent_70%)] filter blur-2xl"
          aria-hidden="true"
        />

        {/* --- 1. CONTACT US HEADING (At the top of the initial viewport) --- */}
        <div
          ref={headerRef}
          className="relative z-30 text-center flex flex-col items-center shrink-0"
        >
          {/* Eyebrow */}
          <div className="flex items-center gap-2 text-[#f0784e] opacity-95 mb-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            <span className="h-[1px] w-5 sm:w-10 bg-gradient-to-r from-transparent to-[#f0784e]" />
            <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.32em] uppercase text-[#f0784e]">
              GET IN TOUCH
            </span>
            <span className="h-[1px] w-5 sm:w-10 bg-gradient-to-l from-transparent to-[#f0784e]" />
          </div>

          {/* Heading with Rozha One font and heritage 3D shadow matching Events heading size */}
          <h2 className="font-rozha text-[clamp(38px,6.5vh,58px)] leading-none tracking-[0.02em] text-[#fde9cf] uppercase [text-shadow:3px_3px_0_#c24b22,5px_5px_0_rgba(24,4,6,0.85)] md:text-[clamp(64px,10vh,104px)] md:[text-shadow:4px_4px_0_#c24b22,7px_7px_0_rgba(24,4,6,0.85)]">
            CONTACT US
          </h2>

          {/* Subtitle */}
          <p className="mt-1.5 font-cinzel text-[11px] sm:text-[12.5px] text-[#fff8eb] max-w-md leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
            Have questions about our events? Want to partner with us? We&apos;d love to hear from you.
          </p>
        </div>

        {/* --- 2. THE GRAND DOOR ASSEMBLY (Directly below heading with elegant spacing) --- */}
        <div
          ref={doorWorldRef}
          className="relative z-25 flex flex-col items-center justify-center select-none my-auto"
          style={{ transformOrigin: "center 42%", opacity: 1 }}
        >
          {/* Sizing: prominent and commanding, fits fully within initial viewport alongside heading */}
          <div
            ref={doorFrameRef}
            onClick={handleKnock}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleKnock();
              }
            }}
            tabIndex={0}
            role="button"
            aria-label="Knock on door to open Contact Us"
            className="relative cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#f0784e] group transition-all duration-300"
            style={{
              height: "clamp(320px, 52vh, 520px)",
              width: "calc(clamp(320px, 52vh, 520px) * 0.8616)",
              perspective: 1400,
            }}
          >
            {/* Arched sanctum interior visible through open door leaves (hidden initially so closed door has 0 black space) */}
            <div
              ref={interiorBackdropRef}
              style={{ opacity: 0 }}
              className="absolute inset-x-[12%] top-[8%] bottom-[4%] bg-[#12020a] rounded-t-[50%] shadow-[inset_0_0_50px_rgba(0,0,0,0.95)] pointer-events-none"
              aria-hidden="true"
            />

            {/* Closed Door Pristine Single-Asset Overlay (guarantees 100% gapless closed state) */}
            <div
              ref={closedOverlayRef}
              style={{ opacity: 1, pointerEvents: "none" }}
              className="absolute inset-0 z-20"
            >
              <img
                src="/assets/contact_us_door.png"
                alt="Rajasthani Royal Entrance Door"
                className="w-full h-full object-fill drop-shadow-[0_15px_35px_rgba(0,0,0,0.85)] filter group-hover:brightness-105 transition-all duration-300"
                draggable={false}
              />
            </div>

            {/* Left Door Panel with 3D Hinge Transform */}
            <div
              ref={leftDoorRef}
              className="absolute left-0 top-0 h-full w-[50%] z-10"
              style={{
                transformOrigin: "left center",
                transform: "rotateY(0deg)",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
              }}
            >
              <img
                src="/assets/contact_us_door_left.png"
                alt="Left door panel"
                className="w-full h-full object-fill pointer-events-none select-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
                draggable={false}
              />
              {/* Dynamic 3D Depth Shade as panel swings into dark interior */}
              <div
                ref={leftShadeRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent"
              />
            </div>

            {/* Right Door Panel with 3D Hinge Transform */}
            <div
              ref={rightDoorRef}
              className="absolute right-0 top-0 h-full w-[50%] z-10"
              style={{
                transformOrigin: "right center",
                transform: "rotateY(0deg)",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
              }}
            >
              <img
                src="/assets/contact_us_door_right.png"
                alt="Right door panel"
                className="w-full h-full object-fill pointer-events-none select-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]"
                draggable={false}
              />
              {/* Dynamic 3D Depth Shade as panel swings into dark interior */}
              <div
                ref={rightShadeRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-transparent"
              />
            </div>
          </div>

          {/* TAP TO KNOCK Invitation Badge beneath the door */}
          <button
            ref={tapCueRef}
            type="button"
            onClick={handleKnock}
            className="mt-2 sm:mt-2.5 z-30 group flex items-center justify-center rounded-full border border-[#f0784e]/60 bg-[#25091a]/95 px-5 py-1.5 sm:px-6 sm:py-2 shadow-[0_6px_24px_rgba(0,0,0,0.6),0_0_20px_rgba(240,120,78,0.25)] backdrop-blur-md transition-all duration-300 hover:border-[#f0784e] hover:bg-[#340c24] hover:shadow-[0_8px_30px_rgba(240,120,78,0.4)] cursor-pointer"
          >
            <span className="font-cinzel text-[11px] sm:text-[12px] font-bold tracking-[0.24em] text-[#fde9cf] uppercase">
              {isKnocking ? "KNOCKING..." : "TAP TO KNOCK"}
            </span>
          </button>
        </div>

        {/* --- 3. THE REVEALED CONTACT FORM (Hidden inside sanctum until door opens & zoom enters) --- */}
        <div
          ref={formWrapperRef}
          aria-hidden="true"
          style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          className="absolute inset-0 z-40 flex flex-col items-center justify-center px-4 sm:px-6"
        >
          {/* Dedicated Back Button above the form */}
          <button
            type="button"
            onClick={closeDoor}
            className="group mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-full border-2 border-[#f0784e] bg-[#29081e]/95 px-5 py-2 font-cinzel text-xs font-bold tracking-[0.24em] text-[#ffd16b] shadow-[0_4px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(240,120,78,0.4)] backdrop-blur-md transition-all duration-200 hover:border-[#ffd16b] hover:bg-[#3d0e2d] hover:text-[#fff] hover:shadow-[0_6px_26px_rgba(240,120,78,0.65)] hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Back to entrance"
            title="Return to entrance"
          >
            <ArrowLeft className="h-4 w-4 text-[#f0784e] transition-transform duration-200 group-hover:-translate-x-1" />
            <span>BACK</span>
          </button>

          <div className="w-full max-w-lg rounded-2xl border border-[#f0784e]/35 bg-[#1b0513]/95 p-4 sm:p-6 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(240,120,78,0.3)]">
            {/* Form Title Header (Clean and centered, back button moved to dedicated entrance button) */}
            <div className="text-center pb-2.5 mb-3 sm:mb-4 border-b border-[#f0784e]/20">
              <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.32em] text-[#f0784e] uppercase mb-0.5 block">
                ROYAL SANCTUM
              </span>
              <h3 className="font-cinzel-decorative text-[19px] sm:text-[23px] font-bold tracking-wide text-[#fff8eb]">
                SEND A <span className="text-[#f0784e]">MESSAGE</span>
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-3.5">
              {/* Field 1: NAME */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/60"
                />
              </div>

              {/* Field 2: EMAIL */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/60"
                />
              </div>

              {/* Field 3: SUBJECT */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/60"
                />
              </div>

              {/* Field 4: MESSAGE */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#f0784e] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#f0784e]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fff8f0] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#f0784e] focus:outline-none focus:ring-1 focus:ring-[#f0784e]/60 resize-none min-h-[75px]"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-1.5">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#f0784e] via-[#e85c2c] to-[#f0784e] py-2.5 font-cinzel text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.22em] text-[#fff8eb] shadow-[0_4px_20px_rgba(240,120,78,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_28px_rgba(240,120,78,0.45)] active:scale-[0.99] disabled:opacity-75 disabled:cursor-not-allowed uppercase cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {status === "sending"
                      ? "SENDING..."
                      : status === "sent"
                        ? "MESSAGE SENT ✓"
                        : "SEND MESSAGE"}
                  </span>
                </button>
                {status === "sent" && (
                  <p className="mt-2 text-center text-xs font-serif italic text-[#f0784e]">
                    Thank you for reaching out! We will get back to you shortly.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. PRESERVED FOOTER SECTION (Outside doorway, fully accessible) */}
      {/* ========================================================================= */}
      <footer
        ref={footerRef}
        className="relative z-20 mx-auto w-full max-w-6xl py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 border-t border-[#f0784e]/25 flex flex-col gap-10 sm:gap-14 md:gap-16"
      >
        {/* Two-Column Details: Let's Connect & Google Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Let's Connect Contact Info */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <h3 className="font-cinzel-decorative text-[24px] sm:text-[28px] font-bold tracking-wide text-[#fff8eb]">
              LET&apos;S <span className="text-[#f0784e]">CONNECT</span>
            </h3>

            <div className="flex flex-col gap-4 sm:gap-5">
              {/* Item 1: Email */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Mail className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fff8eb]">
                    Email
                  </span>
                  <a
                    href="mailto:damru@rishihood.edu.in"
                    className="font-serif text-[12.5px] sm:text-[13.5px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors truncate"
                  >
                    damru@rishihood.edu.in
                  </a>
                  <a
                    href="mailto:support@rishihood.edu.in"
                    className="font-serif text-[12.5px] sm:text-[13.5px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors truncate"
                  >
                    support@rishihood.edu.in
                  </a>
                </div>
              </div>

              {/* Item 2: Phone */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Phone className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fff8eb]">
                    Phone
                  </span>
                  <a
                    href="tel:+919667216931"
                    className="font-serif text-[12.5px] sm:text-[13.5px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors"
                  >
                    +91 96672 16931
                  </a>
                  <a
                    href="tel:+919608026882"
                    className="font-serif text-[12.5px] sm:text-[13.5px] text-[#fcd6cf]/85 hover:text-[#f0784e] transition-colors"
                  >
                    +91 96080 26882
                  </a>
                </div>
              </div>

              {/* Item 3: Location */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <MapPin className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fff8eb]">
                    Location
                  </span>
                  <span className="font-serif text-[12.5px] sm:text-[13.5px] text-[#fcd6cf]/85">
                    Rishihood University, Sonipat
                  </span>
                  <span className="font-serif text-[12.5px] sm:text-[13.5px] text-[#fcd6cf]/85">
                    Delhi NCR, Haryana, India - 131021
                  </span>
                </div>
              </div>

              {/* Follow Us */}
              <div className="flex flex-col gap-2 pt-1">
                <span className="font-cinzel text-[12.5px] sm:text-[13.5px] font-bold tracking-wider text-[#fff8eb]">
                  Follow Us
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://www.instagram.com/damru.fest/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#f0784e] hover:bg-[#380e28] hover:scale-105"
                  >
                    <InstagramIcon className="h-4.5 w-4.5" />
                  </a>
                  <a
                    href="https://www.youtube.com/@rishihooduniversity"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#f0784e]/40 bg-[#25091a]/90 text-[#f0784e] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#f0784e] hover:bg-[#380e28] hover:scale-105"
                  >
                    <YoutubeIcon className="h-4.5 w-4.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Google Map with Heritage Styling */}
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            <h3 className="font-cinzel-decorative text-[24px] sm:text-[28px] font-bold tracking-wide text-[#fff8eb]">
              FIND <span className="text-[#f0784e]">US</span>
            </h3>

            <div className="relative w-full rounded-2xl overflow-hidden border border-[#f0784e]/30 bg-[#230919]/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
              <div className="relative w-full h-[280px] sm:h-[320px] md:h-[360px] rounded-xl overflow-hidden group">
                <iframe
                  title="Rishihood University Map Location"
                  src="https://maps.google.com/maps?width=100%25&height=600&hl=en&q=Rishihood%20University%20Sonipat+(Rishihood%20University)&t=&z=14&ie=UTF8&iwloc=B&output=embed"
                  className="w-full h-full border-0 filter contrast-[1.15] brightness-[0.85] invert-[0.92] hue-rotate-[180deg] saturate-[0.75] transition-opacity duration-300"
                  loading="lazy"
                />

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

        {/* Bottom copyright line */}
        <div className="pt-6 border-t border-[#f0784e]/15 flex flex-col sm:flex-row items-center justify-between text-xs font-serif text-[#fcd6cf]/60 gap-2">
          <span>© DAMRU ’26 · All Rights Reserved.</span>
          <span>Rishihood University Annual Cultural Extravaganza</span>
        </div>
      </footer>
    </section>
  );
}
