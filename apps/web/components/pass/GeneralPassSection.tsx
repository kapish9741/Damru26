import { ArrowRight } from "lucide-react";
import { formatRupees, GENERAL_PASS } from "@/lib/pass";
import { PassTicket, TEXT_SHADOW } from "./PassShell";

/*
 * The home page's General Pass section: the About page's artwork behind a heading, the pass as a parchment ticket and a
 * button through to /general-pass, where it is bought.
 */
export default function GeneralPassSection() {
  return (
    <section id="pass" aria-labelledby="pass-title" className="relative isolate overflow-hidden bg-[#2b0d1c] font-serif text-[#fcedcf]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/events-page-bg.webp?v=3"
        alt=""
        aria-hidden="true"
        width={1920}
        height={1080}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#140505]/60 via-[#140505]/15 to-[#3a0a24]" />

      <div className="mx-auto grid w-full max-w-[1100px] items-center gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div className={TEXT_SHADOW}>
          <p className="font-yatra text-[13px] tracking-[0.18em] text-[#f0d6a0] sm:text-[14px]">Passes are open</p>
          <h2 id="pass-title" className="mt-2 font-rakkas text-[clamp(44px,7vw,80px)] leading-[0.95] text-[#ffe6a8]">
            Get your General Pass
          </h2>
          <p className="mt-4 max-w-md text-[17px] italic leading-snug text-[#f6e7c1] sm:text-[18px]">
            One pass, both days of the royal extravaganza. Book it in a minute and pay with UPI, card or net banking.
          </p>
          {/* a full page load on purpose, like the navbar's About and Contact links */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/general-pass"
            className="mt-7 inline-flex items-center gap-2 bg-[#ffe6a8] px-6 py-3.5 font-yatra text-[17px] text-[#4a1424] shadow-[0_4px_0_#b07a2e] transition [text-shadow:none] hover:bg-[#fff1cf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b84b] active:translate-y-[2px] active:shadow-[0_2px_0_#b07a2e]"
          >
            Buy for {formatRupees(GENERAL_PASS.price)} <ArrowRight size={18} />
          </a>
        </div>
        <PassTicket name={GENERAL_PASS.name} price={formatRupees(GENERAL_PASS.price)} perks={GENERAL_PASS.perks} />
      </div>
    </section>
  );
}
