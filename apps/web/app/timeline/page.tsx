import type { Metadata } from "next";
import SandsOfTimeTimeline from "@/components/timeline/SandsOfTimeTimeline";
import Footer from "@/components/fest/Footer";
import { SITE_URL } from "@/lib/fest";

export const metadata: Metadata = {
  title: "Sands of Time — Festival Event Timeline",
  description:
    "Every Moment Has Its Hour. Explore the Damru '26 festival schedule, venues, prize pools, and live event timings across 28–29 November 2026 at Rishihood University.",
  alternates: { canonical: `${SITE_URL}/timeline` },
  openGraph: {
    title: "Sands of Time — Festival Event Timeline | Damru '26",
    description:
      "Every Moment Has Its Hour. Explore the Damru '26 festival schedule, venues, prize pools, and live event timings across 28–29 November 2026.",
    url: `${SITE_URL}/timeline`,
    siteName: "Damru '26",
    locale: "en_IN",
    type: "website",
  },
};

export default function TimelinePage() {
  return (
    <main className="w-full min-h-screen bg-[#140505]">
      <SandsOfTimeTimeline />
      <div
        className="relative z-10 border-t border-[#d4af37]/20"
        style={{
          background:
            "linear-gradient(to bottom, #260610 0%, #200510 45%, #170410 100%)",
        }}
      >
        <Footer />
      </div>
    </main>
  );
}
