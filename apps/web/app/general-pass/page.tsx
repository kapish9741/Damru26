import type { Metadata } from "next";
import { connection } from "next/server";
import PassShell, { PassTicket } from "@/components/pass/PassShell";
import PassCheckout from "@/components/pass/PassCheckout";
import ProductList from "@/components/pass/ProductList";
import { cashfreeMode } from "@/lib/cashfree";
import { SITE_URL } from "@/lib/fest";
import { formatRupees, GENERAL_PASS } from "@/lib/pass";

export const metadata: Metadata = {
  title: "General Pass",
  description: `Get your Damru '26 General Pass (${formatRupees(GENERAL_PASS.price)}): entry to both days of Rishihood University's cultural fest.`,
  alternates: { canonical: `${SITE_URL}/general-pass` },
};

export default async function GeneralPass() {
  // rendered on each visit, so the test-mode badge follows the server's CASHFREE_ENV and not the one at build time
  await connection();
  const price = formatRupees(GENERAL_PASS.price);
  return (
    <PassShell title="General Pass" back={{ href: "/", label: "Back to Damru" }}>
      <section aria-label="Buy the General Pass" className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        <PassTicket name={GENERAL_PASS.name} price={price} was={formatRupees(GENERAL_PASS.was)} perks={GENERAL_PASS.perks} />
        <PassCheckout mode={cashfreeMode()} price={price} />
      </section>
      <ProductList />
    </PassShell>
  );
}
