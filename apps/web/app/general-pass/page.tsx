import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import PassShell, { INK, PAPER_BG, PassTicket } from "@/components/pass/PassShell";
import PassCheckout from "@/components/pass/PassCheckout";
import ProductList from "@/components/pass/ProductList";
import { cashfreeMode } from "@/lib/cashfree";
import { SITE_URL } from "@/lib/fest";
import { formatRupees, GENERAL_PASS, getPass, PASS_LIST, PASSES } from "@/lib/pass";

export const metadata: Metadata = {
  title: "General Pass",
  description: `Get your Damru '26 General Pass: Day 1 for ${formatRupees(PASSES.day1.price)}, Day 2 for ${formatRupees(PASSES.day2.price)}, or both days for ${formatRupees(GENERAL_PASS.price)}, at Rishihood University's cultural fest.`,
  alternates: { canonical: `${SITE_URL}/general-pass` },
};

/*
 * Buying a pass. The pass is chosen with ?pass= (day1, day2; anything else is the both-days pass), so the ticket and the
 * price are the server's for that pass. Switching passes is a client navigation, so the details typed into the checkout
 * stay; a coupon applied for one pass is checked again for the other.
 */
export default async function GeneralPass({ searchParams }: { searchParams: Promise<{ pass?: string | string[] }> }) {
  // rendered on each visit, so the test-mode badge follows the server's CASHFREE_ENV and not the one at build time
  await connection();
  const pass = getPass((await searchParams).pass) ?? GENERAL_PASS;
  return (
    <PassShell checkoutOnly title="General Pass" back={{ href: "/", label: "Back to Damru" }}>
      <nav aria-label="Choose your pass" className="grid gap-3 sm:grid-cols-3">
        {PASS_LIST.map((p) => (
          <Link
            key={p.id}
            href={p.id === GENERAL_PASS.id ? "/general-pass" : `/general-pass?pass=${p.id}`}
            replace
            scroll={false}
            aria-current={p.id === pass.id ? "page" : undefined}
            className="flex items-baseline justify-between gap-3 border-2 border-transparent px-4 py-3 opacity-80 shadow-[0_6px_16px_rgba(0,0,0,0.3)] transition hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b84b] aria-[current=page]:border-[#4a1424] aria-[current=page]:opacity-100"
            style={{ background: PAPER_BG, color: INK }}
          >
            <span className="font-rakkas text-[22px] leading-none">{p.short}</span>
            <span className="flex items-baseline gap-2 font-rakkas leading-none">
              <s className="text-[15px] opacity-60 decoration-[#a3262a]">
                <span className="sr-only">Was </span>
                {formatRupees(p.was)}
              </s>
              <span className="text-[22px]">{formatRupees(p.price)}</span>
            </span>
          </Link>
        ))}
      </nav>
      {/* on a wide screen the product list sits under the ticket and the checkout keeps its natural height beside both; on a
          phone they stack as ticket, checkout, products */}
      <section
        aria-label={`Buy the ${pass.name}`}
        className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-10"
      >
        <div className="single-day-ticket lg:col-start-1 lg:row-start-1">
          <PassTicket name={pass.name} days={pass.days} price={formatRupees(pass.price)} was={formatRupees(pass.was)} perks={pass.perks} />
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <PassCheckout mode={cashfreeMode()} pass={pass.id} price={formatRupees(pass.price)} />
        </div>
        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <ProductList selectedPass={pass.id} />
        </div>
      </section>
    </PassShell>
  );
}
