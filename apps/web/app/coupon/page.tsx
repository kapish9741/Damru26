import type { Metadata } from "next";
import { cookies } from "next/headers";
import PassShell, { INK, PAPER_BG } from "@/components/pass/PassShell";
import CopyButton from "@/components/coupon/CopyButton";
import { ensureCoupons, getCoupons, getMember, getRedemptions, type Coupon } from "@/lib/coupon/db";
import { COLLEGE_DOMAIN } from "@/lib/coupon/google";
import { readSession, SESSION_COOKIE } from "@/lib/coupon/session";
import { discountedPrice, formatRupees, PASS_LIST, passForOrderId } from "@/lib/pass";

export const metadata: Metadata = {
  title: "Referral Coupons",
  robots: { index: false, follow: false },
};

/*
 * The referral coupon dashboard for Rishihood faculty and the Damru team. Sign in with a college Google account; anyone
 * on the faculty or team list gets their codes here (made on their first visit) and sees how many uses are left.
 */

const ERRORS: Record<string, string> = {
  not_college: `Please sign in with your @${COLLEGE_DOMAIN} college account.`,
  not_listed: "This account isn't on the faculty or Damru team list. If you think it should be, contact the Damru team. Mail at fest@rishihood.edu.in",
  failed: "Sign-in didn't work. Please try again.",
};

/** What the signed-out card tells faculty and staff about entry and their passes */
const STAFF_POINTS = [
  ["Mandatory Gate Check", "Carry your valid Rishihood University staff ID card to the main gate for entry."],
  ["Plus-One", "Get 1 free entry for an accompanying guest."],
  ["Kids Free", "Children aged 12 and under enter free with you."],
  ["Staff Discount", "Get 50% off up to 3 additional passes for family or friends."],
  ["Guest ID", "All accompanying guests must carry a valid government-approved ID card."],
] as const;

const card = "w-full max-w-3xl px-6 py-7 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-9 sm:py-9";
const button =
  "inline-block bg-[#4a1424] px-5 py-3 font-yatra text-[16px] text-[#ffe6a8] shadow-[0_4px_0_#2a0812] transition hover:bg-[#5c1a2e] active:translate-y-[2px] active:shadow-[0_2px_0_#2a0812]";

function describe(c: Coupon) {
  return {
    title: c.discount_pct === 100 ? "Free pass" : `${c.discount_pct}% off`,
    line:
      c.discount_pct === 100
        ? "One General Pass (any day), free"
        : `Off any General Pass: ${PASS_LIST.map((p) => `${p.short} ${formatRupees(discountedPrice(c.discount_pct, p))} instead of ${formatRupees(p.price)}`).join(" · ")}`,
    left: c.max_uses === null ? "Unlimited uses" : `${Math.max(c.max_uses - c.used, 0)} of ${c.max_uses} ${c.max_uses === 1 ? "use" : "uses"} left`,
  };
}

export default async function CouponPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const email = readSession((await cookies()).get(SESSION_COOKIE)?.value);
  const member = email ? await getMember(email) : null;

  // ---- signed out (or no longer on the list) ----
  if (!member) {
    return (
      <PassShell title="Referral Coupons" back={{ href: "/", label: "Back to Damru" }}>
        <section className={`${card} -rotate-[0.4deg]`} style={{ background: PAPER_BG, color: INK }}>
          <p className="font-yatra text-[13px] tracking-[0.18em]">Faculty and Damru team</p>
          <h2 className="mt-1 font-rakkas text-[clamp(30px,4.5vw,42px)] leading-none">Get your referral codes</h2>
          <p className="mt-3 text-[17px] leading-snug">Sign in with your college Google account to view your codes.</p>
          <ul className="mt-3 space-y-1.5 text-[17px] leading-snug">
            {STAFF_POINTS.map(([label, text]) => (
              <li key={label} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#4a1424]" />
                <span>
                  <strong>{label}:</strong> {text}
                </span>
              </li>
            ))}
          </ul>
          {error && ERRORS[error] && (
            <p role="alert" className="mt-4 border-l-4 border-[#a3262a] bg-[#a3262a]/10 px-3 py-2 text-[15px] text-[#7a1418]">
              {ERRORS[error]}
            </p>
          )}
          {/* a full navigation on purpose: it leaves the site for Google's sign-in page */}
          <a href="/api/coupon/auth/login" className={`${button} mt-6`}>
            Sign in with Google
          </a>
        </section>
      </PassShell>
    );
  }

  // ---- signed in ----
  await ensureCoupons(member);
  const [coupons, redemptions] = await Promise.all([getCoupons(member), getRedemptions(member.email)]);

  return (
    <PassShell title="Referral Coupons" back={{ href: "/", label: "Back to Damru" }}>
      <section className={`${card} -rotate-[0.4deg]`} style={{ background: PAPER_BG, color: INK }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-yatra text-[13px] tracking-[0.18em]">{member.role === "faculty" ? "Rishihood faculty" : "Damru team"}</p>
            <h2 className="mt-1 font-rakkas text-[clamp(28px,4vw,40px)] leading-none">Namaste{member.name ? `, ${member.name.split(" ")[0]}` : ""}</h2>
            <p className="mt-1 text-[15px] italic">{member.email}</p>
          </div>
          <form action="/api/coupon/auth/logout" method="post">
            <button type="submit" className="border border-[#4a1424] px-4 py-2 font-yatra text-[14px] transition hover:bg-[#4a1424]/10">
              Sign out
            </button>
          </form>
        </div>

        <ul className="mt-6 space-y-4 border-t border-[#4a1424]/30 pt-6">
          {coupons.map((c) => {
            const d = describe(c);
            return (
              <li key={c.code} className="border border-dashed border-[#4a1424]/45 bg-[#fff8e6]/45 p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-rakkas text-[22px] leading-tight">{d.title}</h3>
                  <p className="font-yatra text-[14px]">{d.left}</p>
                </div>
                <p className="mt-1 text-[15px]">{d.line}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <code className="bg-[#4a1424]/10 px-3 py-1.5 font-mono text-[20px] font-bold tracking-[0.12em]">{c.code}</code>
                  <CopyButton text={c.code} />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-[14px] italic">Share a code with someone buying a General Pass. A code can&apos;t be used on your own pass.</p>
      </section>

      <section className={card} style={{ background: PAPER_BG, color: INK }}>
        <h2 className="font-rakkas text-[26px] leading-none">Used by</h2>
        {redemptions.length === 0 ? (
          <p className="mt-3 text-[16px]">No one has used your codes yet.</p>
        ) : (
          <ul className="mt-4 space-y-2 border-t border-[#4a1424]/30 pt-4">
            {redemptions.map((r) => (
              <li key={r.order_id} className="flex flex-wrap items-baseline gap-x-3 text-[16px]">
                <span className="font-semibold">{r.buyer_name}</span>
                <span className="font-yatra text-[14px]">{passForOrderId(r.order_id)?.short}</span>
                <span className="font-mono text-[13px]">{r.code}</span>
                <span className="text-[14px] italic">{new Date(r.paid_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PassShell>
  );
}
