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
import { getLenis, setSmoothScrollPaused } from "@/lib/smooth-scroll";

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

// When the three knocks land (seconds after the click) and how hard each one is
const KNOCKS = [
  { at: 0, v: 0.85 },
  { at: 0.2, v: 1 },
  { at: 0.38, v: 0.92 },
];
// the door starts to open a beat after the last knock
const OPEN_AFTER = 0.62;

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
  const footerRef = useRef<HTMLDivElement>(null);
  const interiorBackdropRef = useRef<HTMLDivElement>(null);

  const animStateRef = useRef<"closed" | "opening" | "open" | "closing">("closed");
  const isKnockingRef = useRef(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const timeoutsRef = useRef<number[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    isKnockingRef.current = isKnocking;
  }, [isKnocking]);

  // Clean up timers & audio context on unmount
  useEffect(() => {
    return () => {
      document.documentElement.style.overflow = "";
      setSmoothScrollPaused(false);
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  /**
   * Knuckles on a heavy carved wooden door, synthesised with Web Audio so every knock lands exactly with the
   * door's shudder: a short knuckle tap, the low thud of the door body, the ringing of the wooden panel (a few
   * damped modes, slightly different on every knock) and a short room reverb.
   */
  const playKnocks = useCallback(() => {
    try {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const rate = ctx.sampleRate;

      // master: gentle compression so the knocks are full but never clip
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 3;
      comp.connect(ctx.destination);
      const dry = ctx.createGain();
      dry.gain.value = 0.9;
      dry.connect(comp);

      // short, dark room reverb (a stone hall behind the door)
      const irLen = Math.floor(rate * 0.45);
      const ir = ctx.createBuffer(2, irLen, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 3.2);
      }
      const verb = ctx.createConvolver();
      verb.buffer = ir;
      const verbTone = ctx.createBiquadFilter();
      verbTone.type = "lowpass";
      verbTone.frequency.value = 1800;
      const wet = ctx.createGain();
      wet.gain.value = 0.22;
      verb.connect(verbTone);
      verbTone.connect(wet);
      wet.connect(comp);

      const bus = ctx.createGain();
      bus.connect(dry);
      bus.connect(verb);

      const tap = ctx.createBuffer(1, Math.floor(rate * 0.03), rate);
      const tapData = tap.getChannelData(0);
      for (let i = 0; i < tapData.length; i++) tapData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * 0.0035));

      const knock = (t: number, v: number) => {
        // knuckle contact
        const src = ctx.createBufferSource();
        src.buffer = tap;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 1900 + Math.random() * 400;
        bp.Q.value = 1.1;
        const tg = ctx.createGain();
        tg.gain.value = 0.32 * v;
        src.connect(bp);
        bp.connect(tg);
        tg.connect(bus);
        src.start(t);

        // the door body's low thud, dropping in pitch as it is absorbed
        const thud = ctx.createOscillator();
        thud.type = "sine";
        thud.frequency.setValueAtTime(105, t);
        thud.frequency.exponentialRampToValueAtTime(68, t + 0.09);
        const thg = ctx.createGain();
        thg.gain.setValueAtTime(0.0001, t);
        thg.gain.exponentialRampToValueAtTime(0.95 * v, t + 0.004);
        thg.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
        thud.connect(thg);
        thg.connect(bus);
        thud.start(t);
        thud.stop(t + 0.15);

        // wooden panel modes: short, damped, each knock slightly different
        const modes: [number, number, number][] = [
          [182, 0.42, 0.13],
          [264, 0.3, 0.1],
          [397, 0.2, 0.075],
          [566, 0.12, 0.055],
          [842, 0.06, 0.035],
        ];
        for (const [f, g, decay] of modes) {
          const o = ctx.createOscillator();
          o.type = "sine";
          o.frequency.value = f * (0.985 + Math.random() * 0.03);
          const og = ctx.createGain();
          og.gain.setValueAtTime(0.0001, t);
          og.gain.exponentialRampToValueAtTime(g * v, t + 0.003);
          og.gain.exponentialRampToValueAtTime(0.0001, t + decay);
          o.connect(og);
          og.connect(bus);
          o.start(t);
          o.stop(t + decay + 0.02);
        }
      };

      const now = ctx.currentTime + 0.01;
      KNOCKS.forEach((k) => knock(now + k.at, k.v));
    } catch {
      // Graceful silent fallback
    }
  }, []);

  // Bring the door's stage fully on screen (just below the navbar) before the page locks, so the form inside
  // always opens centred, even when the door was clicked while half off-screen
  const centerStage = useCallback((duration: number) => {
    const stage = pinnedWrapperRef.current;
    if (!stage) return;
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
    const delta = stage.getBoundingClientRect().top - navH;
    if (Math.abs(delta) < 2) return;
    const target = window.scrollY + delta;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration, immediate: duration === 0, force: true });
    else window.scrollTo({ top: target, behavior: duration === 0 ? "auto" : "smooth" });
  }, []);

  const startOpening = useCallback(() => {
    animStateRef.current = "opening";
    setSmoothScrollPaused(true);
    document.documentElement.style.overflow = "hidden";
    if (doorWorldRef.current) {
      doorWorldRef.current.style.pointerEvents = "none";
    }
    tlRef.current?.timeScale(1).play();
  }, []);

  // Open Door function
  const openDoor = useCallback((withKnock = false) => {
    if (animStateRef.current === "open" || isKnockingRef.current) return;

    if (!withKnock) {
      centerStage(0);
      startOpening();
      return;
    }

    setIsKnocking(true);
    playKnocks();
    // glide the door into place while the knocks play
    centerStage(OPEN_AFTER * 0.85);

    // the door shudders on each knock, in time with the sound
    const frame = doorFrameRef.current;
    if (frame) {
      const shake = gsap.timeline({ onComplete: () => gsap.set(frame, { x: 0, y: 0, rotate: 0, scale: 1 }) });
      KNOCKS.forEach((k) => {
        shake
          .to(frame, { x: 2.6 * k.v, y: -0.8 * k.v, rotate: 0.18 * k.v, scale: 0.997, duration: 0.035, ease: "power2.out" }, k.at)
          .to(frame, { x: -1.1 * k.v, y: 0.3, rotate: -0.08 * k.v, scale: 1, duration: 0.07, ease: "sine.inOut" }, k.at + 0.035)
          .to(frame, { x: 0, y: 0, rotate: 0, duration: 0.08, ease: "sine.out" }, k.at + 0.105);
      });
    }

    const t = window.setTimeout(() => {
      setIsKnocking(false);
      startOpening();
    }, OPEN_AFTER * 1000);
    timeoutsRef.current.push(t);
  }, [playKnocks, startOpening, centerStage]);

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
    tlRef.current?.timeScale(1.35).reverse();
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
        document.documentElement.style.overflow = "hidden";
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
        document.documentElement.style.overflow = "";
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
      // unlatch: both leaves give a little before they swing
      .to(leftDoor, { rotateY: 4, duration: 0.12, ease: "power1.out" }, 0.08)
      .to(rightDoor, { rotateY: -4, duration: 0.12, ease: "power1.out" }, 0.08)
      // heavy leaves swing open and settle against their stops
      .to(leftDoor, { rotateY: -92, duration: 0.78, ease: "power3.inOut" }, 0.2)
      .to(rightDoor, { rotateY: 92, duration: 0.78, ease: "power3.inOut" }, 0.2)
      .to([leftShade, rightShade], { opacity: 0.85, duration: 0.6, ease: "power2.in" }, 0.24)

      // --- PHASE 2: camera walks through the doorway, starting before the leaves fully settle ---
      .to(doorWorld, { scale: isMobile ? 5.2 : 6.6, duration: 0.8, ease: "power3.in", force3D: true }, 0.72)
      .to(doorWorld, { autoAlpha: 0, duration: 0.28, ease: "power1.in" }, 1.24)

      // --- PHASE 3: Contact Form rises as the camera arrives ---
      .fromTo(
        formWrapper,
        { autoAlpha: 0, scale: 0.93, y: 18 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.75, ease: "expo.out" },
        1.36,
      );

    tlRef.current = tl;

    return () => {
      tl.kill();
      tlRef.current = null;
    };
  }, []);

  // Listen for Escape key to close door when open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && animStateRef.current === "open") {
        closeDoor();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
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
      className="relative w-full overflow-x-clip bg-[#16040f] text-[#fcedcf] flex flex-col selection:bg-[#d4af37] selection:text-[#fcedcf]"
    >
      {/* Background image with gentle ambient overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/assets/image%20copy%204.webp"
          alt="Rajasthani Sunset Heritage"
          className="w-full h-full object-cover object-bottom filter brightness-[0.92] contrast-[1.05]"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#4b2542]/80 via-[#3a0d1c]/80 via-60% to-[#2a0c20]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(30,7,20,0.5)_75%,rgba(10,1,6,0.85)_100%)]" />
        {/* the page settles into the footer's own colour, so the two read as one */}
        <div className="absolute inset-x-0 bottom-0 h-[34rem] bg-gradient-to-b from-transparent via-[#2a0c20]/80 to-[#2a0c20]" />
        {/* the landing page's burnt-orange dusk glow low behind the door */}
        <div className="absolute inset-x-0 top-0 h-[100vh] max-h-[1020px] bg-[radial-gradient(ellipse_70%_34%_at_50%_72%,rgba(239,88,44,0.26),transparent_72%)]" />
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
          <div className="flex items-center gap-2 text-[#d4af37] opacity-95 mb-1 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            <span className="h-[1px] w-5 sm:w-10 bg-gradient-to-r from-transparent to-[#d4af37]" />
            <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.32em] uppercase text-[#d4af37]">
              GET IN TOUCH
            </span>
            <span className="h-[1px] w-5 sm:w-10 bg-gradient-to-l from-transparent to-[#d4af37]" />
          </div>

          {/* Heading with Rozha One font and heritage 3D shadow matching Events heading size */}
          <h2 className="leading-none">
            <span className="sr-only">CONTACT US</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/contact_heading.webp"
              alt=""
              aria-hidden="true"
              width={1400}
              height={414}
              decoding="async"
              draggable={false}
              className="pointer-events-none block h-[clamp(52px,8vh,76px)] w-auto max-w-[78vw] select-none object-contain drop-shadow-[0_4px_14px_rgba(20,5,5,0.6)] md:h-[clamp(80px,12.5vh,128px)]"
            />
          </h2>

          {/* Subtitle */}
          <p className="mt-1.5 font-cinzel text-[11px] sm:text-[12.5px] text-[#fcedcf] max-w-md leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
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
            className="relative cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] group transition-all duration-300"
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
                src="/assets/contact_us_door.webp"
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
                src="/assets/contact_us_door_left.webp"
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
                src="/assets/contact_us_door_right.webp"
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
            className="mt-2 sm:mt-2.5 z-30 group flex items-center justify-center rounded-full border border-[#d4af37]/60 bg-[#25091a]/95 px-5 py-1.5 sm:px-6 sm:py-2 shadow-[0_6px_24px_rgba(0,0,0,0.6),0_0_20px_rgba(240,120,78,0.25)] transition-all duration-300 hover:border-[#d4af37] hover:bg-[#340c24] hover:shadow-[0_8px_30px_rgba(240,120,78,0.4)] cursor-pointer"
          >
            <span className="font-cinzel text-[11px] sm:text-[12px] font-bold tracking-[0.24em] text-[#fcedcf] uppercase">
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
            className="group mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-full border-2 border-[#d4af37] bg-[#29081e]/95 px-5 py-2 font-cinzel text-xs font-bold tracking-[0.24em] text-[#ffd16b] shadow-[0_4px_20px_rgba(0,0,0,0.7),0_0_18px_rgba(240,120,78,0.4)] transition-all duration-200 hover:border-[#ffd16b] hover:bg-[#3d0e2d] hover:text-[#fff] hover:shadow-[0_6px_26px_rgba(240,120,78,0.65)] hover:scale-105 active:scale-95 cursor-pointer"
            aria-label="Back to entrance"
            title="Return to entrance"
          >
            <ArrowLeft className="h-4 w-4 text-[#d4af37] transition-transform duration-200 group-hover:-translate-x-1" />
            <span>BACK</span>
          </button>

          <div className="w-full max-w-lg rounded-2xl border border-[#d4af37]/35 bg-[#1b0513]/95 p-4 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(240,120,78,0.3)]">
            {/* Form Title Header (Clean and centered, back button moved to dedicated entrance button) */}
            <div className="text-center pb-2.5 mb-3 sm:mb-4 border-b border-[#d4af37]/20">
              <span className="font-cinzel text-[10px] sm:text-[11px] font-bold tracking-[0.32em] text-[#d4af37] uppercase mb-0.5 block">
                ROYAL SANCTUM
              </span>
              <h3 className="font-cinzel-decorative text-[19px] sm:text-[23px] font-bold tracking-wide text-[#fcedcf]">
                SEND A <span className="text-[#d4af37]">MESSAGE</span>
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-3.5">
              {/* Field 1: NAME */}
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#d4af37] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#d4af37]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fcedcf] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/60"
                />
              </div>

              {/* Field 2: EMAIL */}
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#d4af37] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#d4af37]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fcedcf] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/60"
                />
              </div>

              {/* Field 3: SUBJECT */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#d4af37] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#d4af37]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fcedcf] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/60"
                />
              </div>

              {/* Field 4: MESSAGE */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-cinzel text-[10px] sm:text-[10.5px] font-bold tracking-[0.24em] text-[#d4af37] uppercase mb-1"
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
                  className="w-full rounded-lg border border-[#d4af37]/25 bg-[#12030d]/90 px-3.5 py-2 text-[13.5px] font-serif text-[#fcedcf] placeholder:text-[#f8c8bf]/35 transition-colors focus:border-[#d4af37] focus:outline-none focus:ring-1 focus:ring-[#d4af37]/60 resize-none min-h-[75px]"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-1.5">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] via-[#e85c2c] to-[#d4af37] py-2.5 font-cinzel text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.22em] text-[#fcedcf] shadow-[0_4px_20px_rgba(240,120,78,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_28px_rgba(240,120,78,0.45)] active:scale-[0.99] disabled:opacity-75 disabled:cursor-not-allowed uppercase cursor-pointer"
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
                  <p className="mt-2 text-center text-xs font-serif italic text-[#d4af37]">
                    Thank you for reaching out! We will get back to you shortly.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. DETAILS SECTION: LET'S CONNECT & FIND US (MAP) */}
      {/* ========================================================================= */}
      <div
        ref={footerRef}
        className="relative z-20 mx-auto w-full max-w-6xl pt-10 sm:pt-14 pb-8 sm:pb-12 px-4 sm:px-6 lg:px-8 border-t border-[#d4af37]/25 flex flex-col gap-10 sm:gap-14"
      >
        {/* Two-Column Details: Let's Connect & Google Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Let's Connect Contact Info */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <h3 className="font-cinzel-decorative text-[24px] sm:text-[28px] font-bold tracking-wide text-[#fcedcf]">
              LET&apos;S <span className="text-[#d4af37]">CONNECT</span>
            </h3>

            <div className="flex flex-col gap-4 sm:gap-5">
              {/* Item 1: Email */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#25091a]/90 text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Mail className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fcedcf]">
                    Email
                  </span>
                  <a
                    href="mailto:damru@rishihood.edu.in"
                    className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85 hover:text-[#d4af37] transition-colors truncate"
                  >
                    damru@rishihood.edu.in
                  </a>
                  <a
                    href="mailto:support@rishihood.edu.in"
                    className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85 hover:text-[#d4af37] transition-colors truncate"
                  >
                    support@rishihood.edu.in
                  </a>
                </div>
              </div>

              {/* Item 2: Phone */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#25091a]/90 text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <Phone className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fcedcf]">
                    Phone
                  </span>
                  <a
                    href="tel:+919667216931"
                    className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85 hover:text-[#d4af37] transition-colors"
                  >
                    +91 96672 16931
                  </a>
                  <a
                    href="tel:+919608026882"
                    className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85 hover:text-[#d4af37] transition-colors"
                  >
                    +91 96080 26882
                  </a>
                </div>
              </div>

              {/* Item 3: Location */}
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#25091a]/90 text-[#d4af37] shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
                  <MapPin className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-cinzel text-[13.5px] sm:text-[14.5px] font-bold text-[#fcedcf]">
                    Location
                  </span>
                  <span className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85">
                    Rishihood University, Sonipat
                  </span>
                  <span className="text-[12.5px] sm:text-[13.5px] text-[#e8d7a7]/85">
                    Delhi NCR, Haryana, India - 131021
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
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4af37]/40 bg-[#25091a]/90 text-[#d4af37] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#d4af37] hover:bg-[#380e28] hover:scale-105"
                  >
                    <InstagramIcon className="h-4.5 w-4.5" />
                  </a>
                  <a
                    href="https://www.youtube.com/@rishihooduniversity"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4af37]/40 bg-[#25091a]/90 text-[#d4af37] shadow-[0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-200 hover:border-[#d4af37] hover:bg-[#380e28] hover:scale-105"
                  >
                    <YoutubeIcon className="h-4.5 w-4.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Google Map with Heritage Styling */}
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            <h3 className="font-cinzel-decorative text-[24px] sm:text-[28px] font-bold tracking-wide text-[#fcedcf]">
              FIND <span className="text-[#d4af37]">US</span>
            </h3>

            <div className="relative w-full rounded-2xl overflow-hidden border border-[#d4af37]/30 bg-[#230919]/80 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
              <div
                className="relative w-full h-[280px] sm:h-[320px] md:h-[360px] rounded-xl overflow-hidden group"
                style={{ transform: "translateZ(0)" }}
              >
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
                  className="absolute top-3.5 left-3.5 z-20 inline-flex items-center gap-1.5 rounded-lg border border-[#d4af37]/45 bg-[#25091a]/90 px-3.5 py-1.5 text-[11px] sm:text-[12px] font-cinzel font-bold text-[#d4af37] shadow-lg transition-all duration-200 hover:bg-[#380e28] hover:border-[#d4af37]"
                >
                  <span>Open in Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
