"use client";

import { r2 } from "@/lib/r2";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";

/** Photographs from Damru 2025 hung along the corridor (1024px copies of public/assets/past gallery 2025). */
const ART = Array.from({ length: 35 }, (_, i) => r2(`/assets/corridor/corridor-${String(i + 1).padStart(2, "0")}.webp`));

// corridor geometry, in world units (a portrait screen gets a narrower, taller corridor so the walls stay in frame)
const WIDE = { w: 14, h: 8 };
const TALL = { w: 7.5, h: 11 };
const FOG_NEAR = 14;
const FOG_FAR = 66;
const SPAWN = 74; // panels and frames are (re)hung beyond the fog, so they always fade in out of the dark
const RING_GAP = 7;
const SPEED = 3.2;
const RUSH = 2.8;
const HOLD_MS = 180;

/** The carved gold picture frame hung around every photograph (public/pastglory/photo-frame.webp, nine-sliced). */
const FRAME_SRC = r2("/pastglory/photo-frame.webp");
const FRAME_SLICE = 117; // px of the frame art that make up each corner and the width of each edge
const FRAME_SHARE = 0.085; // frame width as a share of the photo's shorter side

/** Draws `photo` inside the frame art onto a canvas: corners as they are, edges tiled so the carving isn't stretched. */
function frameCanvas(photo: { width: number; height: number }, source: CanvasImageSource, frame: HTMLImageElement) {
  const b = Math.max(24, Math.round(Math.min(photo.width, photo.height) * FRAME_SHARE));
  const cw = photo.width + b * 2;
  const ch = photo.height + b * 2;
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const S = FRAME_SLICE;
  const fw = frame.naturalWidth;
  const fh = frame.naturalHeight;
  const k = b / S;
  ctx.fillStyle = "#1a0a06";
  ctx.fillRect(0, 0, cw, ch);
  // the photo runs a little under the frame's inner lip, so no gap can show
  const u = b * 0.72;
  ctx.drawImage(source, u, u, cw - u * 2, ch - u * 2);
  // edges, tiled along their length
  const tileH = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, len: number) => {
    const tw = sw * k;
    for (let x = 0; x < len; x += tw) {
      const w = Math.min(tw, len - x);
      ctx.drawImage(frame, sx, sy, (w / tw) * sw, sh, dx + x, dy, w, b);
    }
  };
  const tileV = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, len: number) => {
    const th = sh * k;
    for (let y = 0; y < len; y += th) {
      const h = Math.min(th, len - y);
      ctx.drawImage(frame, sx, sy, sw, (h / th) * sh, dx, dy + y, b, h);
    }
  };
  tileH(S, 0, fw - S * 2, S, b, 0, cw - b * 2);
  tileH(S, fh - S, fw - S * 2, S, b, ch - b, cw - b * 2);
  tileV(0, S, S, fh - S * 2, 0, b, ch - b * 2);
  tileV(fw - S, S, S, fh - S * 2, cw - b, b, ch - b * 2);
  // corners
  ctx.drawImage(frame, 0, 0, S, S, 0, 0, b, b);
  ctx.drawImage(frame, fw - S, 0, S, S, cw - b, 0, b, b);
  ctx.drawImage(frame, 0, fh - S, S, S, 0, ch - b, b, b);
  ctx.drawImage(frame, fw - S, fh - S, S, S, cw - b, ch - b, b, b);
  return canvas;
}

// phones hang a smaller set, to keep GPU memory modest
const artFor = (narrow: boolean) => (narrow ? ART.filter((_, i) => i % 3 !== 2) : ART);

const LOGO_2025_SRC = r2("/assets/corridor-logo.webp");
const LOGO_2024_SRC = r2("/assets/corridor-logo-2024-v2.webp");

const preloadImage = (src: string, cors: boolean) =>
  new Promise<void>((resolve) => {
    const img = new Image();
    if (cors) img.crossOrigin = "anonymous";
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });

/**
 * Starts downloading the frame, logos and photographs while the door is still opening, so the corridor's own loads come
 * straight from the browser cache. Same CORS mode as each consumer, so the cached copies are the ones it reuses.
 */
let preloading: Promise<void> | null = null;
export function preloadCorridor(): Promise<void> {
  // once per page: both doors (and the scroll-in prefetch) share the same downloads; it settles when every image has
  // either arrived or failed, so it never hangs on a broken one
  preloading ??= Promise.all([
    ...[FRAME_SRC, ...artFor(window.innerWidth < 768)].map((src) => preloadImage(src, true)),
    preloadImage(LOGO_2025_SRC, false),
    preloadImage(LOGO_2024_SRC, false),
  ]).then(() => undefined);
  return preloading;
}

function loadFrame() {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // it is drawn into a WebGL texture, which a cross-origin image would otherwise taint
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = FRAME_SRC;
  });
}

type Surface = 0 | 1 | 2 | 3; // left wall, right wall, ceiling, floor

type Panel = { mesh: THREE.Mesh; surface: Surface; len: number };

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The 2024 corridor's logo (public/assets/corridor-logo-2024-v2.webp), for its width and height attributes. */
const LOGO_2024 = { w: 1200, h: 680 };

/**
 * Knocking on a Past Glory door leads here: an endless dark corridor hung with photographs from past editions, walked
 * through by a camera moving down its length. Tap to stop or resume, hold to rush ahead.
 */
export default function GloryCorridor({ onClose, year }: { onClose: () => void; year?: number }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const control = useRef({ paused: false, rush: false });
  const [shown, setShown] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => closeRef.current(), 450);
  };
  const leaveRef = useRef(leave);
  leaveRef.current = leave;

  // fade in, lock the page underneath, and close on Escape
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leaveRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      root.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // the scene
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let alive = true;
    const narrow = window.innerWidth < 768;
    const { w: W, h: H } = window.innerWidth / window.innerHeight < 0.8 ? TALL : WIDE;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) control.current.paused = true;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 1.75));
    renderer.setClearColor(0x0d0208, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d0208);
    // the distance melts into the site's deep plum rather than black
    scene.fog = new THREE.Fog(0x0d0208, FOG_NEAR, FOG_FAR);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 120);

    let needsRender = true;
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(d: T) => {
      disposables.push(d);
      return d;
    };

    // the tunnel: four near-black surfaces, each a slightly different tone so its orientation reads
    const shellLen = SPAWN + 30;
    const plane = keep(new THREE.PlaneGeometry(1, 1));
    const shell: THREE.Mesh[] = [];
    const addShell = (color: number, sx: number, sy: number, setup: (m: THREE.Mesh) => void) => {
      const m = new THREE.Mesh(plane, keep(new THREE.MeshBasicMaterial({ color })));
      m.scale.set(sx, sy, 1);
      setup(m);
      scene.add(m);
      shell.push(m);
    };
    addShell(0x1f0614, shellLen, H, (m) => {
      m.rotation.y = Math.PI / 2;
      m.position.x = -W / 2;
    });
    addShell(0x1f0614, shellLen, H, (m) => {
      m.rotation.y = -Math.PI / 2;
      m.position.x = W / 2;
    });
    addShell(0x15040d, W, shellLen, (m) => {
      m.rotation.x = Math.PI / 2;
      m.position.y = H / 2;
    });
    addShell(0x260819, W, shellLen, (m) => {
      m.rotation.x = -Math.PI / 2;
      m.position.y = -H / 2;
    });

    // the long corner edges and the repeating rectangular frames that recede into the dark
    const lineMat = keep(new THREE.LineBasicMaterial({ color: 0x6b5023 }));
    const ex = W / 2 - 0.015;
    const ey = H / 2 - 0.015;
    const edgeGeo = keep(new THREE.BufferGeometry());
    edgeGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [-ex, -ey, 0, -ex, -ey, -shellLen, ex, -ey, 0, ex, -ey, -shellLen, -ex, ey, 0, -ex, ey, -shellLen, ex, ey, 0, ex, ey, -shellLen],
        3,
      ),
    );
    const edges = new THREE.LineSegments(edgeGeo, lineMat);
    scene.add(edges);
    const ringGeo = keep(new THREE.BufferGeometry());
    ringGeo.setAttribute("position", new THREE.Float32BufferAttribute([-ex, -ey, 0, ex, -ey, 0, ex, ey, 0, -ex, ey, 0], 3));
    const ringCount = Math.ceil(SPAWN / RING_GAP) + 2;
    const rings: THREE.LineLoop[] = [];
    for (let i = 0; i < ringCount; i++) {
      const r = new THREE.LineLoop(ringGeo, lineMat);
      r.position.z = -i * RING_GAP - 3;
      scene.add(r);
      rings.push(r);
    }
    const ringSpan = ringCount * RING_GAP;

    // the artwork
    const rand = mulberry32(2026);
    const textures: THREE.Texture[] = [];
    const materials: THREE.MeshBasicMaterial[] = [];
    const aspects: number[] = [];
    const order: number[] = [];
    let cursor = 0;
    const counts: Record<Surface, number> = narrow ? { 0: 17, 1: 17, 2: 10, 3: 10 } : { 0: 21, 1: 21, 2: 12, 3: 12 };
    const tails: Record<Surface, number> = { 0: 2, 1: 0.5, 2: -4, 3: -1 };
    // where each surface's latest panel hangs (height on a wall, x on the ceiling or floor), its size and its length
    const recent: Record<Surface, { y: number; size: number; len: number }> = {
      0: { y: 0, size: 0, len: 0 },
      1: { y: 0, size: 0, len: 0 },
      2: { y: 0, size: 0, len: 0 },
      3: { y: 0, size: 0, len: 0 },
    };
    const panels: Panel[] = [];
    let camZ = 0;

    const hang = (p: Panel) => {
      const t = order[cursor++ % order.length] ?? 0;
      const aspect = aspects[t] ?? 1.5;
      const material = materials[t];
      const m = p.mesh;
      if (material) m.material = material;
      let len: number;
      let gap: number;
      const prev = recent[p.surface];
      if (p.surface < 2) {
        // wall panels: mostly modest, now and then a big one, hung at scattered heights with no fixed rhythm
        let h = rand() < 0.15 ? 3 + rand() * 0.9 : 1.2 + rand() * 1.7;
        len = h * aspect;
        if (len > 4.4) {
          len = 4.4;
          h = len / aspect;
        }
        const ySpan = H / 2 - h / 2 - 0.35;
        let y = (rand() * 2 - 1) * ySpan;
        // keep clear of the previous panel's height, so neighbours step up and down instead of lining up
        for (let i = 0; i < 4 && Math.abs(y - prev.y) < H * 0.22; i++) y = (rand() * 2 - 1) * ySpan;
        m.scale.set(len, h, 1);
        m.position.y = y;
        gap = 0.8 + rand() * 2.4;
        // a panel well above or below its neighbour may tuck in beside it along the wall
        if (Math.abs(y - prev.y) > (h + prev.size) / 2 + 0.25 && rand() < 0.45) gap = -Math.min(len, prev.len) * (0.2 + rand() * 0.4);
        prev.y = y;
        prev.size = h;
      } else {
        let w = 2 + rand() * 2.2;
        len = w / aspect;
        if (len > 4.4) {
          len = 4.4;
          w = len * aspect;
        }
        const xSpan = W / 2 - w / 2 - 0.5;
        let x = (rand() * 2 - 1) * xSpan;
        for (let i = 0; i < 4 && Math.abs(x - prev.y) < W * 0.2; i++) x = (rand() * 2 - 1) * xSpan;
        m.scale.set(w, len, 1);
        m.position.x = x;
        gap = 2.6 + rand() * 4.4;
        prev.y = x;
        prev.size = w;
      }
      prev.len = len;
      const z = Math.min(tails[p.surface] - gap - len / 2, camZ - SPAWN);
      m.position.z = z;
      tails[p.surface] = z - len / 2;
      p.len = len;
    };

    const buildPanels = () => {
      if (!alive || textures.length === 0) return;
      for (let i = textures.length - 1; i > 0; i--) order.push(i);
      order.push(0);
      // shuffle once, deterministically, so neighbours never share a photo in an obvious pattern
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        const swap = order[i] ?? 0;
        order[i] = order[j] ?? 0;
        order[j] = swap;
      }
      const inset = 0.05;
      (Object.keys(counts) as unknown as Surface[]).forEach((key) => {
        const s = Number(key) as Surface;
        for (let i = 0; i < counts[s]; i++) {
          const mesh = new THREE.Mesh(plane, materials[0]);
          if (s === 0) {
            mesh.rotation.y = Math.PI / 2;
            mesh.position.x = -W / 2 + inset;
          } else if (s === 1) {
            mesh.rotation.y = -Math.PI / 2;
            mesh.position.x = W / 2 - inset;
          } else if (s === 2) {
            mesh.rotation.x = Math.PI / 2;
            mesh.position.y = H / 2 - inset;
          } else {
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.y = -H / 2 + inset;
          }
          const p: Panel = { mesh, surface: s, len: 0 };
          // the first hanging fills the corridor from just ahead of the camera into the distance
          const saved = camZ;
          camZ = 1e9;
          hang(p);
          camZ = saved;
          scene.add(mesh);
          panels.push(p);
        }
      });
      needsRender = true;
    };

    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    let settled = 0;
    const art = artFor(narrow);
    const settle = () => {
      if (alive && ++settled === art.length) buildPanels();
    };
    void loadFrame().then((frameImg) => {
      if (!alive) return;
      art.forEach((src) => {
        loader.load(
          src,
          (loaded) => {
            if (!alive) {
              loaded.dispose();
              return;
            }
            const img = loaded.image as HTMLImageElement;
            let tex: THREE.Texture = loaded;
            let w = img.width;
            let h = img.height;
            const canvas = frameImg ? frameCanvas(img, img, frameImg) : null;
            if (canvas) {
              tex = new THREE.CanvasTexture(canvas);
              loaded.dispose();
              w = canvas.width;
              h = canvas.height;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            textures.push(tex);
            aspects.push(w / h || 1.5);
            materials.push(new THREE.MeshBasicMaterial({ map: tex }));
            renderer.initTexture(tex); // upload now, one at a time, rather than all at once on the first frame
            settle();
          },
          undefined,
          settle,
        );
      });
    });

    // sizing
    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // a narrow screen needs a wider lens to keep both walls in frame
      camera.fov = camera.aspect < 0.8 ? 72 : camera.aspect < 1.2 ? 68 : 62;
      camera.updateProjectionMatrix();
      needsRender = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // one loop drives everything from a single travel distance
    let speed = control.current.paused ? 0 : SPEED;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const { paused, rush } = control.current;
      if (paused) speed = 0;
      else speed += (SPEED * (rush ? RUSH : 1) - speed) * (1 - Math.exp(-dt * 4));
      if (speed > 0.0005) {
        camZ -= speed * dt;
        camera.position.z = camZ;
        needsRender = true;
        for (const p of panels) {
          if (p.mesh.position.z - p.len / 2 > camZ + 2) hang(p);
        }
        for (const r of rings) {
          if (r.position.z > camZ + 1) r.position.z -= ringSpan;
        }
        const shellZ = camZ + 4 - shellLen / 2;
        for (const m of shell) m.position.z = shellZ;
        edges.position.z = camZ + 4;
      }
      if (needsRender) {
        needsRender = false;
        renderer.render(scene, camera);
      }
    };
    for (const m of shell) m.position.z = 4 - shellLen / 2;
    edges.position.z = 4;
    frame = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      disposables.forEach((d) => d.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  // holding past HOLD_MS rushes ahead until release (never while paused); a tap does nothing
  const hold = useRef<{ id: number; timer: number; rushing: boolean } | null>(null);
  const endHold = () => {
    const h = hold.current;
    if (!h) return;
    window.clearTimeout(h.timer);
    hold.current = null;
    control.current.rush = false;
  };
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0 || hold.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const h = {
      id: e.pointerId,
      rushing: false,
      timer: window.setTimeout(() => {
        if (hold.current !== h || control.current.paused) return;
        h.rushing = true;
        control.current.rush = true;
      }, HOLD_MS),
    };
    hold.current = h;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (hold.current?.id === e.pointerId) endHold();
  };
  const onPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (hold.current?.id === e.pointerId) endHold();
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) control.current.paused = !control.current.paused;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!control.current.paused) control.current.rush = true;
    }
  };
  const onKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowUp") control.current.rush = false;
  };
  useEffect(() => {
    const stop = () => {
      control.current.rush = false;
      endHoldRef.current();
    };
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      const h = hold.current;
      if (h) window.clearTimeout(h.timer);
    };
  }, []);
  const endHoldRef = useRef(endHold);
  endHoldRef.current = endHold;

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Past Glory corridor"
      className="fixed inset-0 z-[10000] overflow-hidden bg-[#0d0208] transition-opacity duration-[900ms] ease-in-out"
      style={{ opacity: shown && !leaving ? 1 : 0 }}
    >
      <div ref={hostRef} className="absolute inset-0" aria-hidden="true" />
      <div
        className="absolute inset-0 cursor-pointer select-none outline-none [touch-action:none] [-webkit-tap-highlight-color:transparent]"
        tabIndex={0}
        role="button"
        aria-label="Corridor: press Space to stop or resume, hold the Up arrow to rush ahead"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onPointerCancel}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onContextMenu={(e) => e.preventDefault()}
      />
      <div className="pointer-events-none absolute inset-0 flex select-none flex-col items-center justify-center px-4 text-center">
        <div
          className="absolute left-1/2 top-1/2 h-[150px] w-[min(360px,80vw)] -translate-x-1/2 -translate-y-1/2"
          style={{ background: "radial-gradient(ellipse at center, rgba(13,2,8,0.6), transparent 70%)" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={year === 2024 ? LOGO_2024_SRC : LOGO_2025_SRC}
          alt="Damru"
          width={year === 2024 ? LOGO_2024.w : 1200}
          height={year === 2024 ? LOGO_2024.h : 634}
          decoding="async"
          draggable={false}
          // the 2024 logo is a stacked wordmark (taller for its width), so it is set a little narrower to keep the same footprint
          className={`relative h-auto select-none drop-shadow-[0_0_20px_rgba(255,214,160,0.2)] ${
            year === 2024 ? "w-[clamp(104px,10.5vw,170px)] max-sm:w-[27vw]" : "w-[clamp(120px,12.5vw,200px)] max-sm:w-[32vw]"
          }`}
        />
      </div>
      <button
        type="button"
        onClick={leave}
        aria-label="Leave the corridor"
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/40 bg-[#0d0208]/80 text-xl leading-none text-[#fcedcf]/85 transition-colors hover:border-[#d4af37] hover:text-[#fcedcf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70"
      >
        ×
      </button>
    </div>,
    document.body,
  );
}
