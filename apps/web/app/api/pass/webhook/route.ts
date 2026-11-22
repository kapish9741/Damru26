import { after } from "next/server";
import { getOrder, verifyWebhookSignature } from "@/lib/cashfree";
import { getOrderRedemption, markRedemptionPaid } from "@/lib/coupon/db";
import { getPass, passForOrderId } from "@/lib/pass";
import { sendPassEmail } from "@/lib/pass-email";
import { settlePassOrder } from "@/lib/pass-orders";

/*
 * Cashfree's payment webhook (each order sets this as its notify_url). It confirms a payment even when the buyer closes
 * the tab before coming back to the status page. A payment is only believed after asking Cashfree that the order really
 * is paid, for one of our passes (its tag and its order ID agreeing on which), for the price it should have been (that
 * pass's full price, or exactly its coupon use's): then an order made with a coupon has its coupon use made final, and
 * its pass_orders row is marked paid (and, if that made it paid, the pass email is sent). These are the status page's
 * rules, so the two always agree.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-webhook-timestamp"), request.headers.get("x-webhook-signature"))) {
    return Response.json({ message: "Invalid signature" }, { status: 401 });
  }

  try {
    const event = JSON.parse(raw);
    const order = event?.data?.order;
    const payment = event?.data?.payment;
    console.log(`[pass/webhook] ${event?.type}: ${order?.order_id} ${payment?.payment_status} ₹${order?.order_amount}`);
    // the order is read back from Cashfree before trusting it
    if (payment?.payment_status === "SUCCESS" && typeof order?.order_id === "string") {
      const confirmed = await getOrder(order.order_id).catch(() => null);
      const pass = getPass(confirmed?.order_tags?.pass);
      if (confirmed?.order_status === "PAID" && pass && passForOrderId(confirmed.order_id) === pass) {
        const coupon = confirmed.order_tags?.coupon;
        const redemption = coupon ? await getOrderRedemption(confirmed.order_id) : null;
        const priceOk = coupon
          ? redemption?.code === coupon && redemption.amount === confirmed.order_amount
          : confirmed.order_amount >= pass.price;
        if (priceOk) {
          if (coupon) await markRedemptionPaid(confirmed.order_id);
          // the record is secondary: its failure must not undo or skip the coupon use above
          const justPaid = await settlePassOrder(confirmed, "paid").catch((err) => {
            console.error("[pass/webhook] record", err);
            return false;
          });
          if (justPaid) after(() => sendPassEmail(confirmed.order_id));
        }
      }
    }
  } catch (err) {
    // a signed but unreadable body, or the database being down (the status page settles the coupon too): acknowledge
    // it anyway so Cashfree doesn't keep retrying
    console.error("[pass/webhook]", err);
  }
  return Response.json({ received: true });
}
