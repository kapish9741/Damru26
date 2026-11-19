import { randomBytes } from "node:crypto";
import { cashfree, CashfreeConfigError, cashfreeMode, type CashfreeOrder } from "@/lib/cashfree";
import { checkCoupon, clientIp, releaseRedemption, reserveCoupon } from "@/lib/coupon/db";
import { SITE_URL } from "@/lib/fest";
import { GENERAL_PASS } from "@/lib/pass";
import { recordPassOrder } from "@/lib/pass-orders";

/*
 * Creates a Cashfree order for one General Pass and returns its payment session to the checkout page. The amount is
 * always the server's: the price in lib/pass.ts, less the discount of a coupon code the server has looked up and taken a
 * use of itself. The browser only sends who is buying and the code they typed. A 100% coupon makes a free pass with no
 * Cashfree order at all. Every order is also recorded in pass_orders (lib/pass-orders.ts) for the core team portal.
 */

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request." }, { status: 400 });
  }

  const name = clean(body.name, 80);
  const email = clean(body.email, 120).toLowerCase();
  const phone = clean(body.phone, 15).replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");

  if (name.length < 2) return Response.json({ message: "Please enter your full name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Response.json({ message: "Please enter a valid email." }, { status: 400 });
  if (!/^[6-9]\d{9}$/.test(phone)) return Response.json({ message: "Please enter a valid 10-digit mobile number." }, { status: 400 });

  const orderId = `damru_gp_${Date.now()}_${randomBytes(3).toString("hex")}`;
  let amount: number = GENERAL_PASS.price;
  let coupon: string | null = null;

  if (typeof body.coupon === "string" && body.coupon.trim()) {
    try {
      const check = await checkCoupon(body.coupon, clientIp(request), email);
      if (!check.ok) return Response.json({ message: check.message }, { status: check.status });
      const reserved = await reserveCoupon(check, { orderId, name, email, phone });
      if (!reserved) return Response.json({ message: "This coupon has just been used up." }, { status: 409 });
      amount = check.amount;
      coupon = check.code;
    } catch (err) {
      console.error("[pass/order] coupon", err);
      return Response.json({ message: "Couldn't apply the coupon. Please try again." }, { status: 500 });
    }
    // a free pass is confirmed by its coupon use alone (stored as paid); there is nothing to pay
    if (amount === 0) {
      await recordPassOrder({ orderId, name, email, phone, amount, coupon, status: "paid" }).catch((err) => console.error("[pass/order] record", err));
      return Response.json({ orderId, free: true });
    }
  }

  // live payments always come back to the real domain (the one whitelisted in Cashfree), never a preview URL
  const origin = cashfreeMode() === "production" ? SITE_URL : new URL(request.url).origin;

  try {
    const { ok, status, data } = await cashfree<CashfreeOrder & { message?: string }>("POST", "/orders", {
      order_id: orderId,
      order_amount: amount,
      order_currency: "INR",
      order_note: `Damru '26 ${GENERAL_PASS.name}`,
      order_tags: { pass: GENERAL_PASS.id, ...(coupon && { coupon }) },
      // the status page closes unpaid orders after GENERAL_PASS.holdMinutes; this is Cashfree's own backstop (its minimum is 15 minutes)
      order_expiry_time: new Date(Date.now() + 16 * 60_000).toISOString(),
      customer_details: {
        customer_id: `cust_${phone}`,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
      },
      order_meta: {
        return_url: `${origin}/general-pass/status?order_id={order_id}`,
        // Cashfree only calls https webhooks, so there is none on localhost
        ...(origin.startsWith("https://") && { notify_url: `${origin}/api/pass/webhook` }),
      },
    });

    if (!ok || !data.payment_session_id) {
      console.error(`[pass/order] Cashfree ${status}:`, data.message);
      if (coupon) await releaseRedemption(orderId).catch(() => {});
      // Cashfree's own reason (e.g. "authentication Failed") names no secret, and makes a setup problem easy to spot
      return Response.json({ message: "Couldn't start the payment. Please try again.", reason: `Cashfree ${status}: ${data.message}` }, { status: 502 });
    }
    await recordPassOrder({ orderId: data.order_id, name, email, phone, amount, coupon, status: "pending" }).catch((err) =>
      console.error("[pass/order] record", err),
    );
    // the checkout must open in the same mode the order was made in, so the browser takes it from here
    return Response.json({ orderId: data.order_id, paymentSessionId: data.payment_session_id, mode: cashfreeMode() });
  } catch (err) {
    console.error("[pass/order]", err);
    if (coupon) await releaseRedemption(orderId).catch(() => {});
    const reason = err instanceof CashfreeConfigError ? err.message : "Couldn't reach Cashfree";
    return Response.json({ message: "Couldn't start the payment. Please try again.", reason }, { status: 500 });
  }
}
