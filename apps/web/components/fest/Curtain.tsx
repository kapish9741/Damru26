"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Curtains, Plane, PlaneParams } from "curtainsjs";

interface CurtainProps {
  onAnimationFinished?: () => void;
}

// Vertex shader with continuous smooth wave physics and zero-jitter transitions
const vertexShader = `
precision mediump float;

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

uniform float uTime;
uniform float uProgress;         // 0.0 (closed) -> 1.0 (open)
uniform float uVelocity;         // smoothed movement velocity (0.0 to 1.0)
uniform float uSide;             // -1.0 for Left Curtain, +1.0 for Right Curtain
uniform float uDeformStrength;   // 0.0 closed -> smoothly blends to idle at rest

varying vec3 vVertexPosition;
varying vec2 vTextureCoord;
varying float vFold;

void main() {
    vec3 pos = aVertexPosition;

    if (uDeformStrength > 0.001) {
        // Top (y = 1.0) attached to rod, Bottom (y = -1.0) hangs free
        float hangFactor = clamp((1.0 - pos.y) * 0.5 + 0.2, 0.2, 1.2);

        // Distance from inner opening seam (0.0 at center, 1.0 at outer wall)
        float edgeDist = (uSide < 0.0)
            ? (1.0 - pos.x) * 0.5
            : (pos.x + 1.0) * 0.5;
        edgeDist = clamp(edgeDist, 0.0, 1.0);

        // Natural fabric pleating / vertical folds
        float compression = 1.0 + uProgress * 1.5 * edgeDist;
        float pleatFreq = 14.0 * compression;
        float pleatWave = sin(pos.x * pleatFreq + uSide * uTime * 1.0);

        // Smooth traveling wave that naturally eases into gentle idle cloth motion
        float waveSpeed = uTime * (1.6 + uVelocity * 1.8);
        float wave = sin(edgeDist * 6.0 - waveSpeed + pos.y * 2.2);

        // Combined displacement: continuously scales with uDeformStrength and uVelocity
        float dynamicAmp = 0.5 + uVelocity * 0.5;
        float totalZ = (pleatWave * 0.035 + wave * 0.045 * dynamicAmp) * hangFactor * uDeformStrength;
        pos.z += totalZ;

        // Gentle lateral gather & idle sway along X
        float idleSway = sin(uTime * 1.8 + pos.y * 2.5) * 0.008 * hangFactor * uDeformStrength;
        float gatherX = sin(pos.x * 6.0 + uTime * 1.5) * 0.012 * uVelocity * hangFactor * uDeformStrength;
        pos.x += gatherX + idleSway;

        vFold = totalZ * 8.0;
    } else {
        vFold = 0.0;
    }

    gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);

    vVertexPosition = pos;
    vTextureCoord = aTextureCoord;
}
`;

// Fragment shader with continuous UV mapping and gentle velvet luster
const fragmentShader = `
precision mediump float;

varying vec3 vVertexPosition;
varying vec2 vTextureCoord;
varying float vFold;

uniform sampler2D uCurtain;
uniform float uSide;
uniform float uTime;
uniform float uDeformStrength;

void main() {
    // Continuous UV mapping across both curtains:
    // Left curtain (uSide < 0.0) maps local [0, 1] to image x [0.0, 0.5]
    // Right curtain (uSide > 0.0) maps local [0, 1] to image x [0.5, 1.0]
    vec2 uv = vec2(
        (uSide < 0.0) ? (vTextureCoord.x * 0.5) : (0.5 + vTextureCoord.x * 0.5),
        vTextureCoord.y
    );

    if (uDeformStrength > 0.001) {
        float ripple = sin(uv.y * 16.0 + uTime * 1.8) * 0.0032 * uDeformStrength;
        uv.x += ripple;
    }

    uv = clamp(uv, vec2(0.001), vec2(0.999));

    vec4 color = texture2D(uCurtain, uv);

    if (uDeformStrength > 0.001) {
        float luster = clamp(vFold * 0.35, -0.2, 0.2);
        vec3 highlight = vec3(0.07, 0.04, 0.02) * max(0.0, luster);
        vec3 shadow = vec3(0.05, 0.03, 0.015) * max(0.0, -luster);

        vec3 finalRgb = color.rgb * (1.0 + luster * 0.3) + highlight - shadow;
        gl_FragColor = vec4(finalRgb, color.a);
    } else {
        gl_FragColor = color;
    }
}
`;

export default function Curtain({ onAnimationFinished }: CurtainProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftElRef = useRef<HTMLDivElement>(null);
  const rightElRef = useRef<HTMLDivElement>(null);

  const curtainsRef = useRef<Curtains | null>(null);
  const leftPlaneRef = useRef<Plane | null>(null);
  const rightPlaneRef = useRef<Plane | null>(null);

  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !leftElRef.current || !rightElRef.current) {
      return;
    }

    let curtains: Curtains | null = null;

    try {
      curtains = new Curtains({
        container: containerRef.current,
        pixelRatio: Math.min(1.5, window.devicePixelRatio || 1),
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
        autoResize: true,
        autoRender: true,
        watchScroll: false,
        production: false,
      });

      curtainsRef.current = curtains;

      curtains.onError(() => {
        setWebglReady(false);
      });

      // Left Curtain Plane
      const leftParams: PlaneParams = {
        widthSegments: 48,
        heightSegments: 48,
        alwaysDraw: true,
        transparent: true,
        uniforms: {
          uTime: { name: "uTime", type: "1f", value: 0 },
          uProgress: { name: "uProgress", type: "1f", value: 0 },
          uVelocity: { name: "uVelocity", type: "1f", value: 0 },
          uDeformStrength: { name: "uDeformStrength", type: "1f", value: 0 },
          uSide: { name: "uSide", type: "1f", value: -1.0 },
        },
        vertexShader,
        fragmentShader,
      };

      const leftPlane = new Plane(curtains, leftElRef.current, leftParams);
      leftPlaneRef.current = leftPlane;

      // Right Curtain Plane
      const rightParams: PlaneParams = {
        widthSegments: 48,
        heightSegments: 48,
        alwaysDraw: true,
        transparent: true,
        uniforms: {
          uTime: { name: "uTime", type: "1f", value: 0 },
          uProgress: { name: "uProgress", type: "1f", value: 0 },
          uVelocity: { name: "uVelocity", type: "1f", value: 0 },
          uDeformStrength: { name: "uDeformStrength", type: "1f", value: 0 },
          uSide: { name: "uSide", type: "1f", value: 1.0 },
        },
        vertexShader,
        fragmentShader,
      };

      const rightPlane = new Plane(curtains, rightElRef.current, rightParams);
      rightPlaneRef.current = rightPlane;

      let leftLoaded = false;
      let rightLoaded = false;
      const onBothReady = () => {
        if (leftLoaded && rightLoaded) {
          setWebglReady(true);
        }
      };

      leftPlane.onReady(() => {
        leftLoaded = true;
        onBothReady();
      });

      rightPlane.onReady(() => {
        rightLoaded = true;
        onBothReady();
      });

      const startTime = performance.now();
      let lastX = 0;
      let smoothedVelocity = 0;
      let smoothedDeform = 0;
      let animationSettled = false;

      curtains.onRender(() => {
        const now = performance.now();
        const elapsed = now - startTime;

        if (leftPlaneRef.current && leftElRef.current) {
          // While moving, update WebGL plane coordinates from DOM element
          if (!animationSettled) {
            leftPlaneRef.current.updatePosition();
            if (rightPlaneRef.current) {
              rightPlaneRef.current.updatePosition();
            }
          }

          const rect = leftElRef.current.getBoundingClientRect();
          const currentX = rect.left;
          const targetTravel = window.innerWidth * 0.5 * 0.92;
          const rawProgress = Math.min(1.0, Math.max(0.0, Math.abs(currentX) / targetTravel));

          const rawVelocity = Math.min(1.0, Math.abs(currentX - lastX) * 0.15);
          lastX = currentX;

          // Continuous exponential smoothing for velocity
          smoothedVelocity += (rawVelocity - smoothedVelocity) * 0.12;

          let targetDeform = 0;
          let timeVal = 0;

          if (elapsed < 1800 && rawProgress < 0.005) {
            // State 1: Completely still while closed
            targetDeform = 0;
            timeVal = 0;
          } else {
            timeVal = (elapsed - 1800) * 0.001;

            if (rawProgress >= 0.995) {
              // Settled at final position: gentle idle cloth breathing
              targetDeform = 0.65;
              smoothedVelocity = 0;
              animationSettled = true;
            } else {
              // Active opening movement
              targetDeform = 0.65 + smoothedVelocity * 0.35;
            }
          }

          // Smoothly lerp deformation strength to eliminate any sudden snap or step
          smoothedDeform += (targetDeform - smoothedDeform) * 0.08;

          // Update left plane uniforms
          if (leftPlaneRef.current.uniforms) {
            if (leftPlaneRef.current.uniforms.uTime) {
              leftPlaneRef.current.uniforms.uTime.value = timeVal;
            }
            if (leftPlaneRef.current.uniforms.uProgress) {
              leftPlaneRef.current.uniforms.uProgress.value = rawProgress;
            }
            if (leftPlaneRef.current.uniforms.uVelocity) {
              leftPlaneRef.current.uniforms.uVelocity.value = smoothedVelocity;
            }
            if (leftPlaneRef.current.uniforms.uDeformStrength) {
              leftPlaneRef.current.uniforms.uDeformStrength.value = smoothedDeform;
            }
          }

          // Update right plane uniforms identically
          if (rightPlaneRef.current?.uniforms) {
            if (rightPlaneRef.current.uniforms.uTime) {
              rightPlaneRef.current.uniforms.uTime.value = timeVal;
            }
            if (rightPlaneRef.current.uniforms.uProgress) {
              rightPlaneRef.current.uniforms.uProgress.value = rawProgress;
            }
            if (rightPlaneRef.current.uniforms.uVelocity) {
              rightPlaneRef.current.uniforms.uVelocity.value = smoothedVelocity;
            }
            if (rightPlaneRef.current.uniforms.uDeformStrength) {
              rightPlaneRef.current.uniforms.uDeformStrength.value = smoothedDeform;
            }
          }
        }
      });
    } catch {
      setWebglReady(false);
    }

    return () => {
      if (curtainsRef.current) {
        curtainsRef.current.dispose();
        curtainsRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] w-screen h-[100dvh] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Left Curtain Panel (0 to 50vw) — smoothly moves to left edge and remains permanently frozen */}
      <motion.div
        ref={leftElRef}
        className="absolute left-0 top-0 w-[calc(50vw+0.5px)] h-full overflow-hidden"
        initial={{ x: "0%" }}
        animate={{ x: "-92%" }}
        transition={{
          delay: 1.8,
          duration: 1.6,
          ease: [0.77, 0, 0.175, 1],
        }}
        style={{ willChange: "transform" }}
      >
        <img
          src="/assets/maincurtain5.png"
          data-sampler="uCurtain"
          alt="Theatrical Curtain (Left)"
          crossOrigin="anonymous"
          className="absolute left-0 top-0 w-[100vw] max-w-none h-full object-fill object-left select-none pointer-events-none filter brightness-[0.98] contrast-[1.02]"
          draggable={false}
          fetchPriority="high"
          style={{
            opacity: webglReady ? 0 : 1,
            transition: "opacity 0.2s ease-out",
          }}
        />
      </motion.div>

      {/* Right Curtain Panel (50vw to 100vw) — smoothly moves to right edge and remains permanently frozen */}
      <motion.div
        ref={rightElRef}
        className="absolute left-[50vw] top-0 w-[50vw] h-full overflow-hidden"
        initial={{ x: "0%" }}
        animate={{ x: "92%" }}
        transition={{
          delay: 1.8,
          duration: 1.6,
          ease: [0.77, 0, 0.175, 1],
        }}
        onAnimationComplete={() => {
          onAnimationFinished?.();
        }}
        style={{ willChange: "transform" }}
      >
        <img
          src="/assets/maincurtain5.png"
          data-sampler="uCurtain"
          alt="Theatrical Curtain (Right)"
          crossOrigin="anonymous"
          className="absolute right-0 top-0 w-[100vw] max-w-none h-full object-fill object-right select-none pointer-events-none filter brightness-[0.98] contrast-[1.02]"
          draggable={false}
          fetchPriority="high"
          style={{
            opacity: webglReady ? 0 : 1,
            transition: "opacity 0.2s ease-out",
          }}
        />
      </motion.div>
    </div>
  );
}
