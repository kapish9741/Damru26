"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";

const SECTION_IDS = ["hero", "events", "sponsors", "gallery", "contact"] as const;

export default function SectionTracker() {
  const trackedSections = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // the loader visits each page once behind itself on phones (see SiteLoader warmPages): that is not a view
          if (document.documentElement.hasAttribute("data-warming")) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const id = entry.target.id;
            if (id && !trackedSections.current.has(id)) {
              trackedSections.current.add(id);
              trackEvent("section_view", { section_name: id });
              observer.unobserve(entry.target);
            }
          }
        });
      },
      {
        threshold: 0.5,
      }
    );

    // Initial pass to observe all available sections
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return null;
}

