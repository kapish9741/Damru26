"use client";

import React from "react";

interface MainCurtainProps {
  className?: string;
}

export default function MainCurtain({ className = "" }: MainCurtainProps) {
  return (
    <div
      className={`absolute inset-0 w-full h-full pointer-events-none select-none z-10 ${className}`}
      aria-hidden="true"
    >
      <img
        src="/assets/backgroundbg6.png"
        alt="Rajasthani Theatre Frame"
        className="absolute inset-0 w-full h-full object-cover object-center"
        draggable={false}
      />
    </div>
  );
}
