import type { Metadata } from "next";
import PassShell, { INK, PAPER_BG } from "@/components/pass/PassShell";

export const metadata: Metadata = {
  title: "Page Not Found",
};

/** The 404 page, in the same frame as the About and General Pass pages. */
export default function NotFound() {
  return (
    <PassShell title="Lost in the palace" back={{ href: "/", label: "Back to Damru" }}>
      <section
        className="relative w-full max-w-xl -rotate-[0.6deg] px-6 py-8 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-10"
        style={{ background: PAPER_BG, color: INK }}
      >
        <span aria-hidden="true" className="absolute -top-2.5 left-10 h-[18px] w-16 -rotate-2 bg-[#e6c477]/90 shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />
        <p className="font-yatra text-[13px] tracking-[0.18em]">Error 404</p>
        <h2 className="mt-1 font-rakkas text-[clamp(32px,5vw,46px)] leading-none">This page doesn&apos;t exist</h2>
        <p className="mt-3 text-[17px] leading-snug">The page you&apos;re looking for has wandered off, or was never here. Let&apos;s get you back to the festival.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {/* full page loads on purpose, like the rest of the site's links home: the home page opens on the game */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="bg-[#4a1424] px-5 py-3 font-yatra text-[16px] text-[#ffe6a8] shadow-[0_4px_0_#2a0812] transition hover:bg-[#5c1a2e]">
            Go home
          </a>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/events" className="border border-[#4a1424] px-5 py-3 font-yatra text-[16px] transition hover:bg-[#4a1424]/10">
            See the events
          </a>
        </div>
      </section>
    </PassShell>
  );
}
