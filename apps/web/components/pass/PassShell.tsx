import { ArrowLeft } from "lucide-react";
import Footer from "@/components/fest/Footer";
import { FEST_CONFIG } from "@/lib/fest";
import { NON_REFUNDABLE } from "@/lib/pass";

/*
 * The frame of the General Pass pages and the 404 page: the About page's look (the plum artwork fixed behind everything, gold Rakkas
 * heading, the footer fading in at the bottom) around whatever the page puts in it.
 */

export const PAPER_BG = "#f1e2bf url(/assets/events-card-paper.webp) center / cover";
export const INK = "#4a1424";
export const TEXT_SHADOW = "[text-shadow:0_1px_3px_rgba(20,4,12,0.95),0_0_14px_rgba(20,4,12,0.8)]";

export default function PassShell({ title, back, children, checkoutOnly = false }: { checkoutOnly?: boolean; title: string; back: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <main data-checkout-page={checkoutOnly ? "" : undefined} className="relative min-h-screen overflow-x-clip bg-[#140505] font-serif text-[#fcedcf]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[100lvh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/events-page-bg.webp?v=3" alt="" width={1920} height={1080} className="h-full w-full object-cover" draggable={false} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#140505]/55 via-[#140505]/10 to-[#140505]/60" />
      </div>

      <div className={`relative z-10 mx-auto flex w-full max-w-[1100px] flex-col px-4 sm:px-6 ${checkoutOnly ? "gap-6 pt-3 pb-2 sm:gap-8 lg:pt-3" : "gap-10 pt-5 pb-16 sm:gap-14 sm:pb-20 lg:pt-8"}`}>
        <header className={TEXT_SHADOW}>
          {/* a full page load on purpose, like the About page: the home page opens on the game and its intro scripts */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href={back.href}
            className="inline-flex items-center gap-2 font-yatra text-[15px] text-[#fff1cf] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b84b]"
          >
            <ArrowLeft size={16} /> {back.label}
          </a>
          <p className={`${checkoutOnly ? "mt-3" : "mt-8"} font-yatra text-[13px] tracking-[0.18em] text-[#f0d6a0] sm:text-[14px]`}>
            {FEST_CONFIG.name} · {FEST_CONFIG.tagline}
          </p>
          <h1 className="mt-2 font-rakkas text-[clamp(48px,8.5vw,96px)] leading-[0.95] text-[#ffe6a8]">{title}</h1>
        </header>
        {children}
      </div>

      {!checkoutOnly && <><div aria-hidden="true" className="relative z-10 h-32 bg-gradient-to-b from-transparent to-[#260610] sm:h-44" />
      <div className="relative z-10" style={{ background: "linear-gradient(to bottom, #260610 0%, #200510 45%, #170410 100%)" }}>
        <Footer />
      </div></>}
    </main>
  );
}

/** The pass itself as a parchment ticket: name, the days it admits, price, that it is non-refundable (with the old price struck through, if given) and what it includes. */
export function PassTicket({ name, days, price, was, perks }: { name: string; days: string; price: string; was?: string; perks: readonly string[] }) {
  return (
    <div className="relative -rotate-[0.6deg] px-6 py-7 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-8 sm:py-9" style={{ background: PAPER_BG, color: INK }}>
      <span aria-hidden="true" className="absolute -top-2.5 left-10 h-[18px] w-16 -rotate-2 bg-[#e6c477]/90 shadow-[0_1px_2px_rgba(0,0,0,0.25)]" />
      <p className="font-yatra text-[13px] tracking-[0.18em]">Admit one · {days}</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-dashed border-[#4a1424]/40 pb-4">
        <h2 className="font-rakkas text-[clamp(30px,4vw,42px)] leading-none">{name}</h2>
        <p className="flex items-baseline gap-2.5 font-rakkas leading-none">
          {was && (
            <s className="text-[clamp(20px,2.6vw,26px)] opacity-60 decoration-[#a3262a] decoration-2">
              <span className="sr-only">Was </span>
              {was}
            </s>
          )}
          <span className="text-[clamp(30px,4vw,40px)]">
            {was && <span className="sr-only">now </span>}
            {price}
          </span>
        </p>
      </div>
      <ul className="mt-4 space-y-2.5 text-[16px] leading-snug sm:text-[17px]">
        {perks.map((p) => (
          <li key={p} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#4a1424]" />
            {p}
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-dashed border-[#4a1424]/40 pt-3 font-yatra text-[14px]">{NON_REFUNDABLE}</p>
    </div>
  );
}
