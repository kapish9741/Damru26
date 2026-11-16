import { getOrder, verifyWebhookSignature } from "@/lib/cashfree";
import { markRedemptionPaid } from "@/lib/coupon/db";

/*
 * Cashfree's payment webhook (each order sets this as its notify_url). It confirms a payment even when the buyer closes
 * the tab before coming back to the status page. A confirmed payment is logged, and the Cashfree dashboard stays the
 * record of every pass sold; an order made with a coupon also has its coupon use made final, after asking Cashfree
 * that the order really is paid.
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
    // only coupon orders have anything to settle; the order is read back from Cashfree before trusting it
    if (payment?.payment_status === "SUCCESS" && order?.order_tags?.coupon && typeof order.order_id === "string") {
      const confirmed = await getOrder(order.order_id).catch(() => null);
      if (confirmed?.order_status === "PAID" && confirmed.order_tags?.coupon) await markRedemptionPaid(confirmed.order_id);
    }
  } catch (err) {
    // a signed but unreadable body, or the database being down (the status page settles the coupon too): acknowledge
    // it anyway so Cashfree doesn't keep retrying
    console.error("[pass/webhook]", err);
  }
  return Response.json({ received: true });
}
