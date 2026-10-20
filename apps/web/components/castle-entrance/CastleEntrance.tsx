"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./castle-entrance.css";

/** Receding arches inside the doorway: scale of the gate silhouette and its colour, outermost first. */
const ARCHES = [
  { k: 0.93, c: "#2b0d07" },
  { k: 0.78, c: "#4a170b" },
  { k: 0.63, c: "#782b11" },
  { k: 0.49, c: "#a94818" },
  { k: 0.36, c: "#d96f26" },
  { k: 0.24, c: "#f99a42" },
  { k: 0.13, c: "#ffc979" },
] as const;

/**
 * Pinned, scroll-scrubbed palace entrance that closes the page. Stacks, back to front:
 *   lit palace interior -> palace facade with the doorway cut out -> two hinged door panels (+ a shade layer each).
 * Scrolling swings the heavy gates INWARD on their outer hinges (they recede into the doorway, as real palace gates
 * do), warm light spills out, then the camera dollies through the doorway into the interior.
 * One GSAP timeline drives everything, so it reverses cleanly on scroll-up.
 */
export default function CastleEntrance() {
  const rootRef = useRef<HTMLElement>(null);
  const interiorRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const facadeRef = useRef<HTMLImageElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const leftShadeRef = useRef<HTMLDivElement>(null);
  const rightShadeRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLButtonElement>(null);
  const lipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Keep the scene hidden until the (large) facade has decoded, so the doors never appear on their own.
    const facadeImg = facadeRef.current;
    const markReady = () => {
      root.dataset.ready = "true";
    };
    if (facadeImg?.complete && facadeImg.naturalWidth > 0) markReady();
    else facadeImg?.addEventListener("load", markReady, { once: true });

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const left = leftRef.current;
      const right = rightRef.current;
      const leftShade = leftShadeRef.current;
      const rightShade = rightShadeRef.current;
      const world = worldRef.current;
      const facade = facadeRef.current;
      const interior = interiorRef.current;
      const cue = cueRef.current;
      const lip = lipRef.current;
      if (!left || !right || !leftShade || !rightShade || !world || !facade || !interior || !cue || !lip) return;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      triggerRef.current = tl.scrollTrigger ?? null;

      tl
        // 0-10%: the gates stand closed; slow push-in, invitation and the soft top edge fade away
        .to(world, { scale: 1.04, duration: 0.12, ease: "sine.inOut" }, 0)
        .to(cue, { autoAlpha: 0, y: -10, duration: 0.07 }, 0.02)
        .to(lip, { autoAlpha: 0, duration: 0.08 }, 0)
        // 10-60%: the leaves are pushed inward on their outer hinges. Heavy: slow to start, momentum mid-way, easing
        // to rest. The right leaf lags the left a touch, as real doors never move in perfect lockstep.
        .to(left, { rotateY: 76, duration: 0.5, ease: "power2.inOut" }, 0.1)
        .to(right, { rotateY: -74, duration: 0.5, ease: "power2.inOut" }, 0.125)
        // the outer faces turn away from the light and fall into shadow as the gates swing back
        .to(leftShade, { opacity: 0.72, duration: 0.5, ease: "power2.in" }, 0.1)
        .to(rightShade, { opacity: 0.72, duration: 0.5, ease: "power2.in" }, 0.125)
        // the light inside warms up gradually, so the first crack between the leaves is a glimmer, not a bright line
        .fromTo(interior, { opacity: 0.35 }, { opacity: 1, duration: 0.32, ease: "power2.out" }, 0.1)
        // the hall behind drifts toward the camera a little slower than the gates (parallax)
        .fromTo(interior, { scale: 1 }, { scale: 1.12, duration: 0.4, ease: "power1.out" }, 0.1)
        // 50-94%: the camera moves through the doorway; the stonework slides past and off the edges of the screen
        .to(world, { scale: 9, duration: 0.44, ease: "power2.in" }, 0.5)
        .to(interior, { scale: 1.7, duration: 0.44, ease: "power2.in" }, 0.5)
        // by now the facade is wider than the screen; the doors dissolve a little ahead of it and the stonework last
        .to([left, right], { autoAlpha: 0, duration: 0.1 }, 0.72)
        .to(facade, { autoAlpha: 0, duration: 0.12, ease: "power1.in" }, 0.86);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
        triggerRef.current = null;
      };
    });

    return () => {
      facadeImg?.removeEventListener("load", markReady);
      mm.revert();
    };
  }, []);

  const enter = () => {
    const st = triggerRef.current;
    if (!st) return;
    window.scrollTo({ top: st.end, behavior: "smooth" });
  };

  return (
    <section ref={rootRef} className="castle-entrance" aria-label="Entrance to the palace">
      <div className="castle-entrance__sticky">
        <div className="castle-entrance__scene" aria-hidden="true">
          <div ref={interiorRef} className="castle-entrance__interior">
            <div className="castle-entrance__hall" />
            {ARCHES.map((a) => (
              <span key={a.k} className="castle-entrance__arch" style={{ "--k": a.k, "--c": a.c } as CSSProperties} />
            ))}
            <div className="castle-entrance__glow" />
          </div>
          <div ref={worldRef} className="castle-entrance__world">
            {/* eslint-disable @next/next/no-img-element */}
            <img
              ref={facadeRef}
              className="castle-entrance__facade"
              src="/castle/facade.webp"
              alt=""
              width={1672}
              height={941}
              decoding="async"
              draggable={false}
            />
            <div ref={leftRef} className="castle-entrance__door-panel castle-entrance__door-panel--left">
              <img className="castle-entrance__door-img" src="/castle/door-left.webp" alt="" decoding="async" draggable={false} />
              <div ref={leftShadeRef} className="castle-entrance__door-shade castle-entrance__door-shade--left" />
            </div>
            <div ref={rightRef} className="castle-entrance__door-panel castle-entrance__door-panel--right">
              <img className="castle-entrance__door-img" src="/castle/door-right.webp" alt="" decoding="async" draggable={false} />
              <div ref={rightShadeRef} className="castle-entrance__door-shade castle-entrance__door-shade--right" />
            </div>
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>

        <div ref={lipRef} className="castle-entrance__lip" aria-hidden="true" />

        <button ref={cueRef} type="button" className="castle-entrance__cue" onClick={enter}>
          <span className="castle-entrance__cue-title">Enter the Palace</span>
          <span className="castle-entrance__cue-sub">Scroll to open the gates</span>
          <span className="castle-entrance__cue-arrow" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
