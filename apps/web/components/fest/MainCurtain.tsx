"use client";

import React from "react";

interface MainCurtainProps {
  className?: string;
}

export default function MainCurtain({ className = "" }: MainCurtainProps) {
  return (
    <div
      className={`absolute inset-x-0 top-0 w-full pointer-events-none select-none z-30 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <img
        src="/assets/main-curtain.png"
        alt="Main Stage Curtain Frame"
        className="w-full h-auto max-h-[85vh] sm:max-h-[90vh] object-cover object-top drop-shadow-[0_10px_25px_rgba(0,0,0,0.6)]"
        draggable={false}
      />
    </div>
  );
}
