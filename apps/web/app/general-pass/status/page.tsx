import type { Metadata } from "next";
import { after } from "next/server";
import PassShell, { INK, PAPER_BG } from "@/components/pass/PassShell";
import AutoRefresh from "@/components/pass/AutoRefresh";
import { getOrder, hasPendingPayment, terminateOrder } from "@/lib/cashfree";
import { getOrderRedemption, markRedemptionPaid, releaseRedemption } from "@/lib/coupon/db";
import { formatRupees, getPass, HOLD_MINUTES, passForOrderId } from "@/lib/pass";
import { sendPassEmail } from "@/lib/pass-email";
import { recordPassOrder, settlePassOrder } from "@/lib/pass-orders";

export const metadata: Metadata = {
  title: "Payment Status",
  robots: { index: false, follow: false },
};

/*
 * Where Cashfree sends the buyer back to. The page never trusts the URL: it asks Cashfree for the order itself and only
 * calls it a pass when the order is one of our pass orders (its pass tag and its order ID agreeing on which pass), paid,
 * for that pass's full price, or for exactly the price of the coupon use our database holds for that order. A free pass
 * (100% coupon) has no Cashfree order: its paid coupon use in the database is the pass. It also settles the order's
 * record (pass_orders) and its coupon use: final once paid, given back once the order is closed. If this visit is what
 * made the order paid, it also sends the pass email.
 */

const STATES = {
  paid: { heading: "You're in!", line: "Your pass is confirmed. Show this order ID at the entry desk.", accent: "#1f6b34" },
  pending: { heading: "Payment pending", line: "We haven't received the payment yet. This page updates on its own; if it isn't completed within a few minutes, the order closes.", accent: "#9a6400" },
  failed: { heading: "Payment not completed", line: "No pass was booked and you haven't been charged for one. You can try again.", accent: "#a3262a" },
  checking: { heading: "Confirming your pass", line: "We're checking your order. This page updates on its own in a few seconds.", accent: "#9a6400" },
  missing: { heading: "Order not found", line: "We couldn't find this order. If you were charged, write to us with your payment details.", accent: "#a3262a" },
} as const;

/** Anyone with the link can open this page, so the email is only hinted at: kapish@gmail.com -> ka****@gmail.com */
const maskEmail = (email: string) => email.replace(/^(.{1,2})[^@]*/, "$1****");

export default async function PassStatus({ searchParams }: { searchParams: Promise<{ order_id?: string | string[] }> }) {
  const { order_id } = await searchParams;
  // which pass an order is for comes from its ID's prefix (damru_gp_ for both days, as every order was before the day passes)
  const orderPass = typeof order_id === "string" ? passForOrderId(order_id) : null;
  const valid = typeof order_id === "string" && !!orderPass && /^[A-Za-z0-9_]{1,40}$/.test(order_id.slice(orderPass.orderPrefix.length));
  // the database being briefly unreachable is not the same as "no coupon use": that is shown as "checking" and retried
  const [cashfreeOrder, lookup] = valid
    ? await Promise.all([
        getOrder(order_id).catch(() => null),
        getOrderRedemption(order_id).then(
          (redemption) => ({ redemption, dbDown: false }),
          () => ({ redemption: null, dbDown: true }),
        ),
      ])
    : [null, { redemption: null, dbDown: false }];
  let order = cashfreeOrder;
  const { redemption, dbDown } = lookup;

  const isPass = !!orderPass && getPass(order?.order_tags?.pass) === orderPass;
  // a coupon order must match its coupon use exactly: same code, and the amount the server set for it
  const couponOk = !order?.order_tags?.coupon || (redemption?.code === order.order_tags.coupon && redemption.amount === order.order_amount);
  const expected = order?.order_tags?.coupon && redemption ? redemption.amount : (orderPass?.price ?? Infinity);

  // an order still unpaid after the hold time, with no payment in progress, is closed so it reads as not completed
  if (order && isPass && order.order_status === "ACTIVE" && order.created_at) {
    const age = Date.now() - new Date(order.created_at).getTime();
    if (age > HOLD_MINUTES * 60_000 && !(await hasPendingPayment(order.order_id).catch(() => true))) {
      await terminateOrder(order.order_id).catch(() => false);
      order = (await getOrder(order.order_id).catch(() => null)) ?? order;
    }
  }

  const freePass = !order && !!orderPass && redemption?.amount === 0 && redemption.status === "paid";

  // a coupon order (or a possible free pass) can't be judged without its coupon use
  const needsDb = !!order?.order_tags?.coupon || (valid && !order);

  const state: keyof typeof STATES = freePass
    ? "paid"
    : dbDown && needsDb
      ? "checking"
      : !order || !isPass || !couponOk
      ? "missing"
      : order.order_status === "PAID" && order.order_amount >= expected
        ? "paid"
        : order.order_status === "ACTIVE"
          ? "pending"
          : "failed";
  const s = STATES[state];

  const logRecord = (err: unknown) => {
    console.error("[pass/status] record", err);
    return false;
  };
  const [settledPaid, recordedFree] = await Promise.all([
    order && isPass && couponOk && (state === "paid" || state === "failed") && settlePassOrder(order, state).catch(logRecord),
    // a free pass's record is written when it is made; this fills it in if that write failed (a no-op otherwise)
    freePass &&
      recordPassOrder({
        orderId: redemption.order_id,
        pass: orderPass!.id,
        name: redemption.buyer_name,
        email: redemption.buyer_email,
        phone: redemption.buyer_phone ?? "",
        amount: 0,
        coupon: redemption.code,
        status: "paid",
      }).catch(logRecord),
    order &&
      isPass &&
      couponOk &&
      redemption &&
      (state === "paid" && redemption.status !== "paid"
        ? markRedemptionPaid(order.order_id).catch(() => {})
        : state === "failed" && redemption.status === "reserved" && releaseRedemption(order.order_id).catch(() => {})),
  ]);
  if ((state === "paid" && settledPaid === true) || recordedFree === true) after(() => sendPassEmail(order?.order_id ?? redemption!.order_id));

  const details: [string, string][] = freePass
    ? [
        ["Order ID", redemption.order_id],
        ["Pass", orderPass!.name],
        ["Name", redemption.buyer_name],
        ["Email", maskEmail(redemption.buyer_email)],
        ["Coupon", redemption.code],
        ["Amount", `${formatRupees(0)} (free pass)`],
      ]
    : order && isPass && couponOk
      ? [
          ["Order ID", order.order_id],
          ["Pass", orderPass!.name],
          ["Name", order.customer_details?.customer_name ?? ""],
          ["Email", maskEmail(order.customer_details?.customer_email ?? "")],
          ...(order.order_tags?.coupon ? [["Coupon", order.order_tags.coupon] as [string, string]] : []),
          ["Amount", formatRupees(order.order_amount)],
        ]
      : [];

  return (
    <PassShell title="General Pass" back={{ href: "/general-pass", label: "Back to the pass" }}>
      <section className="mx-auto w-full max-w-xl -rotate-[0.4deg] px-6 py-8 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:px-9" style={{ background: PAPER_BG, color: INK }}>
        <p className="font-yatra text-[13px] tracking-[0.18em]" style={{ color: s.accent }}>
          {state === "paid" ? "Paid · Confirmed" : "Payment status"}
        </p>
        <h2 className="mt-1 font-rakkas text-[clamp(32px,5vw,46px)] leading-none">{s.heading}</h2>
        <p className="mt-3 text-[17px] leading-snug">{s.line}</p>
        {(state === "pending" || state === "checking") && <AutoRefresh seconds={5} />}

        {details.length > 0 && (
          <dl className="mt-5 space-y-2 border-t border-dashed border-[#4a1424]/40 pt-4">
            {details.map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-2 text-[15px]">
                <dt className="font-yatra">{label}</dt>
                <span aria-hidden="true" className="min-w-3 flex-1 translate-y-[-3px] border-b border-dotted border-[#4a1424]/35" />
                <dd className="break-all text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {state !== "paid" && state !== "checking" && (
          <a
            href="/general-pass"
            className="mt-6 inline-block bg-[#4a1424] px-5 py-3 font-yatra text-[16px] text-[#ffe6a8] shadow-[0_4px_0_#2a0812] transition hover:bg-[#5c1a2e]"
          >
            Try again
          </a>
        )}
      </section>
    </PassShell>
  );
}
