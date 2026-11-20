import { randomInt } from "node:crypto";
import { sql } from "@/lib/db";
import type { PassId } from "@/lib/price";

/*
 * The portal's reads and writes, server only. Custom codes live in the main site's coupons table as kind 'custom' (no
 * owner); the main site's checkout (apps/web/lib/coupon/db.ts) takes their discount and cap from their row, and counts
 * uses with coupon_uses(), the same rule used here.
 */

export interface CustomCoupon {
  code: string;
  discount_pct: number;
  /** null: unlimited */
  max_uses: number | null;
  label: string | null;
  created_by: string | null;
  active: boolean;
  created_at: string;
  /** paid uses, and ones whose payment may still be going through */
  used: number;
  paid: number;
}

export async function listCoupons(): Promise<CustomCoupon[]> {
  return (await sql()`
    SELECT c.code, c.discount_pct, c.max_uses, c.label, c.created_by, c.active, c.created_at, coupon_uses(c.code) AS used,
           (SELECT count(*)::int FROM coupon_redemptions r WHERE r.code = c.code AND r.status = 'paid') AS paid
    FROM coupons c WHERE c.kind = 'custom'
    ORDER BY c.created_at DESC`) as CustomCoupon[];
}

/** Same as the main site's codes: 8 characters with no look-alikes (no 0/O, 1/I/L), after a DAMRU- prefix. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => `DAMRU-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export async function createCoupon(c: { discountPct: number; maxUses: number | null; label: string | null; createdBy: string }) {
  for (let attempt = 0; ; attempt++) {
    const code = newCode();
    try {
      await sql()`INSERT INTO coupons (code, owner_email, kind, discount_pct, max_uses, label, created_by)
                  VALUES (${code}, NULL, 'custom', ${c.discountPct}, ${c.maxUses}, ${c.label}, ${c.createdBy})`;
      return code;
    } catch (err) {
      // the one other way this fails is a code that is already taken: try another
      if (!(err instanceof Error && /coupons_pkey/.test(err.message)) || attempt === 4) throw err;
    }
  }
}

export async function setCouponActive(code: string, active: boolean) {
  await sql()`UPDATE coupons SET active = ${active} WHERE code = ${code} AND kind = 'custom'`;
}

export type OrderStatus = "paid" | "pending" | "unpaid" | "failed";

export interface PassOrder {
  order_id: string;
  /** 'general' (both days; every order before the day passes), 'day1' or 'day2' */
  pass: PassId;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string | null;
  amount: number;
  coupon: string | null;
  /** 'referral': a faculty or team member's code; 'portal': a code made here; null: no code */
  coupon_type: "referral" | "portal" | null;
  /** a referral code's owner (the faculty or team member who gave it out): their name, if known, and email */
  referrer_name: string | null;
  referrer_email: string | null;
  /** a portal code's note on what it is for */
  coupon_label: string | null;
  status: OrderStatus;
  created_at: string;
  paid_at: string | null;
}

/**
 * Every pass order (of one pass, or of all of them), newest first. One still 'pending' after 30 minutes was never paid (Cashfree closes an unpaid
 * order after 16; the rest covers a bank or UPI payment still settling), so it reads as 'unpaid'.
 */
export async function listOrders(status: OrderStatus | null, pass: PassId | null): Promise<PassOrder[]> {
  return (await sql()`
    SELECT * FROM (
      SELECT p.order_id, p.pass, p.buyer_name, p.buyer_email, p.buyer_phone, p.amount, p.coupon, p.coupon_type, p.created_at, p.paid_at,
             m.name AS referrer_name, c.owner_email AS referrer_email, c.label AS coupon_label,
             CASE WHEN p.status = 'pending' AND p.created_at < now() - interval '30 minutes' THEN 'unpaid' ELSE p.status END AS status
      FROM pass_orders p
      LEFT JOIN coupons c ON c.code = p.coupon
      LEFT JOIN coupon_members m ON m.email = c.owner_email
    ) o
    WHERE (${status}::text IS NULL OR o.status = ${status}) AND (${pass}::text IS NULL OR o.pass = ${pass})
    ORDER BY created_at DESC
    LIMIT 2000`) as PassOrder[];
}

export async function orderTotals() {
  const [t] = (await sql()`
    SELECT count(*) FILTER (WHERE status = 'paid')::int AS paid,
           coalesce(sum(amount) FILTER (WHERE status = 'paid'), 0)::int AS revenue,
           count(*) FILTER (WHERE status = 'paid' AND coupon_type = 'referral')::int AS referral,
           count(*) FILTER (WHERE status = 'paid' AND coupon_type = 'portal')::int AS portal,
           count(*) FILTER (WHERE status <> 'paid')::int AS not_paid
    FROM pass_orders`) as { paid: number; revenue: number; referral: number; portal: number; not_paid: number }[];
  // an aggregate always returns one row
  return t!;
}

/** Paid passes and the money collected, for each pass. */
export async function totalsByPass() {
  return (await sql()`
    SELECT pass, count(*)::int AS paid, coalesce(sum(amount), 0)::int AS revenue
    FROM pass_orders WHERE status = 'paid' GROUP BY pass`) as { pass: string; paid: number; revenue: number }[];
}
