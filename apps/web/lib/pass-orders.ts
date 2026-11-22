import type { CashfreeOrder } from "@/lib/cashfree";
import { sql } from "@/lib/db";
import { GENERAL_PASS, getPass, type PassId } from "@/lib/pass";

/*
 * The record of every pass order (pass_orders in scripts/coupon-schema.sql), server only, read by the core team
 * portal. Cashfree stays the authority on whether an order was paid: rows only become 'paid' or 'failed' after the
 * order has been read back from Cashfree (the webhook and the status page). Writing here never blocks a sale: callers
 * log a failure and carry on: the next settle (or, for a free pass, the next visit to its status page) fills in a row
 * that is missing. coupon_type() in the schema says which kind of code an order used. pass_orders.pass is the pass's id
 * in lib/pass.ts ('general' for both days, the only pass before the day passes, and so every older row's).
 *
 * Both writes say whether the order has just become paid (this call made it so). That happens once per order, whoever
 * gets there first (the webhook, the status page, or the order route for a free pass), so it is when the pass email is
 * sent (lib/pass-email.ts).
 */

export interface NewPassOrder {
  orderId: string;
  pass: PassId;
  name: string;
  email: string;
  phone: string;
  amount: number;
  coupon: string | null;
  /** 'paid' for a free pass, which has no Cashfree order */
  status: "pending" | "paid";
}

/** Returns true if this made a paid order (a free pass), false if the row was already there or is only pending. */
export async function recordPassOrder(o: NewPassOrder): Promise<boolean> {
  const rows = (await sql()`
    INSERT INTO pass_orders (order_id, pass, buyer_name, buyer_email, buyer_phone, amount, coupon, coupon_type, status, paid_at)
    VALUES (${o.orderId}, ${o.pass}, ${o.name}, ${o.email}, ${o.phone}, ${o.amount}, ${o.coupon},
            coupon_type(${o.coupon}),
            ${o.status}, CASE WHEN ${o.status} = 'paid' THEN now() END)
    ON CONFLICT (order_id) DO NOTHING
    RETURNING status`) as { status: string }[];
  return rows[0]?.status === "paid";
}

/**
 * A Cashfree order (read back from Cashfree) is paid or can no longer be paid. A paid row is never changed back. Returns
 * true if this call is the one that made it paid.
 */
export async function settlePassOrder(order: CashfreeOrder, status: "paid" | "failed"): Promise<boolean> {
  const c = order.customer_details;
  const pass = getPass(order.order_tags?.pass) ?? GENERAL_PASS;
  const rows = (await sql()`
    INSERT INTO pass_orders (order_id, pass, buyer_name, buyer_email, buyer_phone, amount, coupon, coupon_type, status, created_at, paid_at)
    VALUES (${order.order_id}, ${pass.id}, ${c?.customer_name ?? ""}, ${c?.customer_email ?? ""}, ${c?.customer_phone ?? null},
            ${Math.round(order.order_amount)}, ${order.order_tags?.coupon ?? null},
            coupon_type(${order.order_tags?.coupon ?? null}),
            ${status}, ${order.created_at ?? new Date().toISOString()},
            CASE WHEN ${status} = 'paid' THEN now() END)
    ON CONFLICT (order_id) DO UPDATE SET status = EXCLUDED.status, paid_at = EXCLUDED.paid_at, updated_at = now()
    WHERE pass_orders.status <> 'paid' AND pass_orders.status <> EXCLUDED.status
    RETURNING status`) as { status: string }[];
  return rows[0]?.status === "paid";
}
