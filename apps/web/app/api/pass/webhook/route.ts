import { verifyWebhookSignature } from "@/lib/cashfree";

/*
 * Cashfree's payment webhook (each order sets this as its notify_url). It confirms a payment even when the buyer closes
 * the tab before coming back to the status page. There is no database, so a confirmed payment is logged, and the
 * Cashfree dashboard stays the record of every pass sold.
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
  } catch {
    // a signed but unreadable body: acknowledge it anyway so Cashfree doesn't keep retrying
  }
  return Response.json({ received: true });
}
