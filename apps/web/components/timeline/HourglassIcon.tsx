"use client";

import React from "react";

interface HourglassIconProps {
  className?: string;
  size?: number;
  animate?: boolean;
}

/**
 * Sands of Time — Stylized Royal Hourglass Icon
 * Minimal, evocative silhouette with subtle trickling sand particles.
 */
export default function HourglassIcon({
  className = "w-6 h-6",
  size = 24,
  animate = true,
}: HourglassIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldHourglass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f5d77f" />
          <stop offset="50%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#a27b20" />
        </linearGradient>
        <linearGradient id="sandGlow" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#ffe6a8" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#f2b84b" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id="particleGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f5d77f" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Top and Bottom Royal Plates */}
      <path
        d="M10 6C10 5.44772 10.4477 5 11 5H37C37.5523 5 38 5.44772 38 6C38 6.55228 37.5523 7 37 7H11C10.4477 7 10 6.55228 10 6Z"
        fill="url(#goldHourglass)"
      />
      <rect x="13" y="7" width="22" height="1.5" rx="0.75" fill="#f5d77f" fillOpacity="0.6" />
      <path
        d="M10 42C10 41.4477 10.4477 41 11 41H37C37.5523 41 38 41.4477 38 42C38 42.5523 37.5523 43 37 43H11C10.4477 43 10 42.5523 10 42Z"
        fill="url(#goldHourglass)"
      />
      <rect x="13" y="39.5" width="22" height="1.5" rx="0.75" fill="#f5d77f" fillOpacity="0.6" />

      {/* Glass Bulb Contours */}
      <path
        d="M14 8.5C14 14.5 20.5 20.5 22.5 23C20.5 25.5 14 31.5 14 37.5M34 8.5C34 14.5 27.5 20.5 25.5 23C27.5 25.5 34 31.5 34 37.5"
        stroke="url(#goldHourglass)"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Glass Sheen Highlights */}
      <path
        d="M17 11C17 14 19.5 18 21 19.5"
        stroke="#ffffff"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
      <path
        d="M17 35C17 32 19.5 28 21 26.5"
        stroke="#ffffff"
        strokeWidth="0.8"
        strokeLinecap="round"
        strokeOpacity="0.3"
      />

      {/* Upper Sand Chamber */}
      <path
        d="M17 14C17 14 20 18 24 18C28 18 31 14 31 14C31 14 29 20 25.5 22.5C24.5 23 23.5 23 22.5 22.5C19 20 17 14 17 14Z"
        fill="url(#sandGlow)"
        fillOpacity="0.85"
      />

      {/* Lower Sand Pyramid Mound */}
      <path
        d="M16 37C16.5 33 21 29 24 29C27 29 31.5 33 32 37H16Z"
        fill="url(#sandGlow)"
        fillOpacity="0.9"
      />

      {/* Flowing Sand Stream & Trickling Droplets */}
      <line
        x1="24"
        y1="22"
        x2="24"
        y2="30"
        stroke="#ffe6a8"
        strokeWidth="1.25"
        strokeLinecap="round"
        className={animate ? "animate-pulse" : ""}
      />

      {/* Tiny Sand Particles */}
      <circle cx="24" cy="24" r="0.8" fill="#ffe6a8" />
      <circle cx="24" cy="27" r="0.75" fill="#f5d77f" />
      <circle cx="24" cy="30" r="0.9" fill="#ffffff" />
    </svg>
  );
}
