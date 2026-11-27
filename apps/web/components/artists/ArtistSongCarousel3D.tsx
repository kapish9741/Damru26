"use client";

import { ExternalLink } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import ArtistImage from "./ArtistImage";
import styles from "./ArtistSongCarousel3D.module.css";

type Song = { title: string; cover: string; streams: number; track: string };
type Gesture = { id: number; x: number; y: number; rotation: number; dragging: boolean };
type Snap = { from: number; to: number; elapsed: number; focus: boolean };

const TRACK_DURATION_MS = 7_200;
const SNAP_MS = 420;
const SLOT_ANGLE = 31;
const VISIBLE_ARC = SLOT_ANGLE * 2.5;
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("en");

const wrap = (value: number, limit: number) => ((value % limit) + limit) % limit;
const normalize = (angle: number) => wrap(angle + 180, 360) - 180;
const angleAt = (rotation: number, index: number, step: number) =>
  normalize(rotation + index * step) * (SLOT_ANGLE / step);
const isVisible = (angle: number) => angle >= -VISIBLE_ARC && angle < VISIBLE_ARC;
const opacityAt = (distance: number) =>
  (1 - (distance / 126) ** 1.5) * Math.min(1, Math.max(0, (VISIBLE_ARC - distance) / 10));
const faceTurnAt = (angle: number) => Math.max(-60, Math.min(60, angle * 1.12)) - angle;
const scaleAt = (distance: number) => 1 - Math.min(1, distance / VISIBLE_ARC) * 0.18;
const trackUrl = (track: string) => `https://open.spotify.com/track/${track}`;

export default function ArtistSongCarousel3D({
  songs,
  artwork,
}: {
  songs: readonly [Song, ...Song[]];
  artwork: string;
}) {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLUListElement>(null);
  const step = 360 / songs.length;

  useEffect(() => {
    const root = rootRef.current;
    const viewportElement = viewportRef.current;
    const ringElement = ringRef.current;
    if (!root || !viewportElement || !ringElement) return;
    const viewport = viewportElement;
    const ring = ringElement;

    const covers = Array.from(ring.querySelectorAll<HTMLAnchorElement>("a[data-song-index]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;
    const stack = root.closest("[data-stack-layer]");
    let rotation = 0;
    let activeIndex = 0;
    let frame = 0;
    let lastTime: number | undefined;
    let visible = false;
    let obscured = false;
    let hovering = false;
    let ignoreClick = false;
    let gesture: Gesture | null = null;
    let snap: Snap | null = null;
    // Read the drag scale once per gesture so pointer moves only write transforms.
    let degreesPerPixel = 0;

    const indexAt = (angle: number) => wrap(Math.round(-angle / step), songs.length);

    function paint() {
      ring.style.setProperty("--rotation", `${rotation}deg`);
      covers.forEach((cover, index) => {
        const angle = angleAt(rotation, index, step);
        if (!isVisible(angle)) {
          if (cover.style.visibility !== "hidden") cover.style.visibility = "hidden";
          return;
        }
        if (cover.style.visibility === "hidden") cover.style.visibility = "visible";
        cover.parentElement?.style.setProperty("--angle", `${angle - rotation}deg`);
        const distance = Math.abs(angle);
        cover.style.setProperty("--face-turn", `${faceTurnAt(angle)}deg`);
        cover.style.setProperty("--depth-scale", String(scaleAt(distance)));
        cover.style.opacity = String(opacityAt(distance));
      });
      const index = indexAt(rotation);
      if (index !== activeIndex) {
        activeIndex = index;
        setActive(index);
      }
    }

    function canRun() {
      if (!visible || obscured || document.hidden || gesture) return false;
      if (snap) return true;
      return !hovering && !reduce.matches && !viewport.contains(document.activeElement);
    }

    function updatePlayback() {
      if (canRun()) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = undefined;
      }
    }

    function tick(time: number) {
      frame = 0;
      if (!canRun()) {
        lastTime = undefined;
        return;
      }

      const dt = lastTime === undefined ? 0 : Math.min(time - lastTime, 50);
      lastTime = time;
      const transition = snap;
      if (transition) {
        transition.elapsed += dt;
        const progress = Math.min(1, transition.elapsed / SNAP_MS);
        rotation = normalize(transition.from + (transition.to - transition.from) * (1 - (1 - progress) ** 3));
        if (progress === 1) snap = null;
      } else {
        rotation = normalize(rotation - dt * step / TRACK_DURATION_MS);
      }
      paint();
      if (transition?.focus && !snap) covers[activeIndex]?.focus({ preventScroll: true });
      updatePlayback();
    }

    function select(index: number, focus = false) {
      const distance = normalize(-index * step - rotation);
      if (reduce.matches || Math.abs(distance) < 0.01) {
        snap = null;
        rotation = normalize(-index * step);
        paint();
        if (focus) covers[index]?.focus({ preventScroll: true });
      } else {
        snap = { from: rotation, to: rotation + distance, elapsed: 0, focus };
        lastTime = undefined;
      }
      updatePlayback();
    }

    function onPointerDown(event: PointerEvent) {
      if (gesture || !event.isPrimary || event.button !== 0) return;
      ignoreClick = false;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, rotation, dragging: false };
      degreesPerPixel = step / Math.max(76, viewport.clientWidth * 0.23);
      updatePlayback();
    }

    function onPointerMove(event: PointerEvent) {
      if (!gesture || gesture.id !== event.pointerId) return;
      const x = event.clientX - gesture.x;
      if (!gesture.dragging) {
        if (Math.abs(x) < 7 || Math.abs(x) < Math.abs(event.clientY - gesture.y)) return;
        viewport.setPointerCapture(event.pointerId);
        gesture.dragging = true;
        snap = null;
        viewport.dataset.dragging = "";
      }
      rotation = normalize(gesture.rotation + (x - Math.sign(x) * Math.min(Math.abs(x), 7)) * degreesPerPixel);
      paint();
    }

    function onPointerEnd(event: PointerEvent) {
      if (!gesture || gesture.id !== event.pointerId) return;
      const { dragging } = gesture;
      gesture = null;
      delete viewport.dataset.dragging;
      if (dragging) {
        ignoreClick = true;
        select(indexAt(rotation));
      } else {
        updatePlayback();
      }
    }

    function onPointerLeave(event: PointerEvent) {
      if (!viewport.hasPointerCapture(event.pointerId)) onPointerEnd(event);
    }

    function onClick(event: MouseEvent) {
      if (ignoreClick && event.detail > 0) {
        ignoreClick = false;
        event.preventDefault();
        return;
      }
      const cover = (event.target as Element).closest<HTMLAnchorElement>("a[data-song-index]");
      if (!cover) return;
      const index = Number(cover.dataset.songIndex);
      if (index === activeIndex) return;
      event.preventDefault();
      select(index, document.activeElement === cover);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      select(wrap(indexAt(snap?.to ?? rotation) + direction, songs.length), viewport.contains(document.activeElement));
    }

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovering = true;
      updatePlayback();
    };
    const onLeave = () => {
      hovering = false;
      updatePlayback();
    };
    const onFocusOut = () => queueMicrotask(updatePlayback);
    const onPreferenceChange = () => {
      if (reduce.matches) select(indexAt(snap?.to ?? rotation), snap?.focus);
      updatePlayback();
    };
    const checkObscured = () => {
      obscured = Boolean(stack?.hasAttribute("data-stack-hidden") || stack?.hasAttribute("data-offscreen") ||
        html.hasAttribute("data-game-open") || html.hasAttribute("data-loader") || html.hasAttribute("data-touch-scrolling"));
      updatePlayback();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      updatePlayback();
    }, { threshold: 0.15 });
    const attributes = new MutationObserver(checkObscured);
    attributes.observe(html, { attributeFilter: ["data-game-open", "data-loader", "data-touch-scrolling"] });
    if (stack) attributes.observe(stack, { attributeFilter: ["data-stack-hidden", "data-offscreen"] });
    observer.observe(viewport);
    checkObscured();

    const preventDrag = (event: DragEvent) => event.preventDefault();
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("keydown", onKeyDown);
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerEnd);
    viewport.addEventListener("pointercancel", onPointerEnd);
    viewport.addEventListener("lostpointercapture", onPointerEnd);
    viewport.addEventListener("pointerleave", onPointerLeave);
    viewport.addEventListener("click", onClick, true);
    viewport.addEventListener("dragstart", preventDrag);
    viewport.addEventListener("focusin", updatePlayback);
    viewport.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", updatePlayback);
    reduce.addEventListener("change", onPreferenceChange);

    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      attributes.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("keydown", onKeyDown);
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerEnd);
      viewport.removeEventListener("pointercancel", onPointerEnd);
      viewport.removeEventListener("lostpointercapture", onPointerEnd);
      viewport.removeEventListener("pointerleave", onPointerLeave);
      viewport.removeEventListener("click", onClick, true);
      viewport.removeEventListener("dragstart", preventDrag);
      viewport.removeEventListener("focusin", updatePlayback);
      viewport.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", updatePlayback);
      reduce.removeEventListener("change", onPreferenceChange);
    };
  }, [songs.length, step]);

  const current = songs[active] ?? songs[0];
  return (
    <div ref={rootRef} className={styles.carousel} role="group" aria-label="Song carousel">
      <div ref={viewportRef} className={styles.viewport}>
        <ul ref={ringRef} className={styles.ring}>
          {songs.map(({ title, cover, streams, track }, index) => {
            const angle = angleAt(0, index, step);
            return (
              <li key={track} className={styles.position} style={{ "--angle": `${angle}deg` } as CSSProperties}>
                <a
                  className={styles.cover}
                  data-song-index={index}
                  href={trackUrl(track)}
                  aria-label={`${title}, ${full.format(streams)} Spotify streams`}
                  aria-current={active === index ? "true" : undefined}
                  tabIndex={active === index ? 0 : -1}
                  draggable={false}
                  style={{
                    "--face-turn": `${faceTurnAt(angle)}deg`,
                    "--depth-scale": scaleAt(Math.abs(angle)),
                    opacity: isVisible(angle) ? opacityAt(Math.abs(angle)) : 0,
                    visibility: isVisible(angle) ? "visible" : "hidden",
                  } as CSSProperties}
                >
                  <ArtistImage
                    src={`${artwork}/${cover}.webp`}
                    alt=""
                    width={448}
                    height={448}
                    draggable={false}
                    sources={[{
                      sizes: "(max-width: 600px) 110px, 155px",
                      files: [
                        { path: `${artwork}/delivery/${cover}-256.avif`, width: 256 },
                        { path: `${artwork}/delivery/${cover}-384.avif`, width: 384 },
                      ],
                    }]}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={styles.details}>
        <div>
          <span className={styles.title}>{current.title}<ExternalLink size={12} strokeWidth={1.5} aria-hidden="true" /></span>
          <span className={styles.streams}>
            <span aria-hidden="true">{compact.format(current.streams)} streams</span>
            <span className="sr-only">{full.format(current.streams)} Spotify streams</span>
          </span>
        </div>
      </div>
    </div>
  );
}
