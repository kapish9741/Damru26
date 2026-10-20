"use client";

import React, { useState } from "react";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Events", href: "#events" },
  { label: "About", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

function StarSeparator() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-1.5 h-1.5 sm:w-2 sm:h-2 md:w-2.5 md:h-2.5 text-[#bfa972] flex-shrink-0 select-none pointer-events-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
      aria-hidden="true"
    >
      <path d="M12 0C12 7.2 16.8 12 24 12C16.8 12 12 16.8 12 24C12 16.8 7.2 12 0 12C7.2 12 12 7.2 12 0Z" />
    </svg>
  );
}

export default function Navbar() {
  const [activeItem, setActiveItem] = useState("Home");

  return (
    <nav
      className="navbar relative z-50 flex items-center justify-center w-full px-2 py-1 select-none"
      aria-label="Festival Navigation"
    >
      <div className="flex items-center justify-center gap-1.5 xs:gap-2.5 sm:gap-3.5 md:gap-4 lg:gap-5 text-[12.5px] xs:text-[13.5px] sm:text-[14.5px] md:text-[15.5px] tracking-[0.04em]">
        {NAV_ITEMS.map((item, index) => {
          const isActive = activeItem === item.label;

          return (
            <React.Fragment key={item.label}>
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveItem(item.label);
                  document
                    .querySelector(item.href)
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`relative px-0.5 py-0.5 sm:px-1 sm:py-0.5 font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "text-[#e8d7a7] [text-shadow:0_1px_3px_rgba(0,0,0,0.95),0_2px_8px_rgba(0,0,0,0.8)]"
                    : "text-[#c8b37e] hover:text-[#e8d7a7] [text-shadow:0_1px_3px_rgba(0,0,0,0.85)] hover:[text-shadow:0_1px_4px_rgba(0,0,0,0.95)]"
                }`}
              >
                <span>{item.label}</span>

                {/* Active Indicator: Golden underline with center diamond accent */}
                {isActive && (
                  <div className="absolute -bottom-1 sm:-bottom-1.5 left-0 right-0 flex items-center justify-center pointer-events-none">
                    <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#c8b37e]/90 to-[#c8b37e]" />
                    <div className="w-1.5 h-1.5 bg-[#c8b37e] rotate-45 flex-shrink-0 shadow-[0_1px_3px_rgba(0,0,0,0.8)]" />
                    <div className="h-[1px] w-full bg-gradient-to-r from-[#c8b37e] via-[#c8b37e]/90 to-transparent" />
                  </div>
                )}
              </a>

              {/* Four-pointed star separator between items */}
              {index < NAV_ITEMS.length - 1 && <StarSeparator />}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
}
