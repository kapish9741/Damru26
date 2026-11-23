import { sql } from "@/lib/db";
import type { PassId } from "@/lib/price";

/*
 * The finance portal's reads, server only (it never writes). Everything comes from the main site's tables
 * (apps/web/scripts/coupon-schema.sql): pass_orders for every order, and for cashback referrers (students and core team
 * members, each with a 'student' code) that code and its coupon_redemptions, where each paid use carries what the owner
 * earned (reward: 20% of the pass's full price). Paying them out happens outside the site.
 */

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
  /** 'referral': a faculty, team or student code; 'portal': a core team code; null: no code */
  coupon_type: "referral" | "portal" | null;
  /** a referral code's owner */
  referrer_name: string | null;
  referrer_email: string | null;
  referrer_role: "faculty" | "team" | "student" | null;
  /** what a student earned for this order, if it was paid with their code */
  reward: number | null;
  status: OrderStatus;
  created_at: string;
  paid_at: string | null;
}

/**
 * Every pass order (of one pass, or of all of them), newest first. One still 'pending' after 30 minutes was never paid
 * (Cashfree closes an unpaid order after 16; the rest covers a bank or UPI payment still settling), so it reads as 'unpaid'.
 */
export async function listOrders(status: OrderStatus | null, pass: PassId | null): Promise<PassOrder[]> {
  return (await sql()`
    SELECT * FROM (
      SELECT p.order_id, p.pass, p.buyer_name, p.buyer_email, p.buyer_phone, p.amount, p.coupon, p.coupon_type, p.created_at, p.paid_at,
             m.name AS referrer_name, c.owner_email AS referrer_email, m.role AS referrer_role,
             CASE WHEN p.status = 'paid' THEN r.reward END AS reward,
             CASE WHEN p.status = 'pending' AND p.created_at < now() - interval '30 minutes' THEN 'unpaid' ELSE p.status END AS status
      FROM pass_orders p
      LEFT JOIN coupons c ON c.code = p.coupon
      LEFT JOIN coupon_members m ON m.email = c.owner_email
      LEFT JOIN coupon_redemptions r ON r.order_id = p.order_id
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
           count(*) FILTER (WHERE status = 'paid' AND coupon_type = 'portal')::int AS portal
    FROM pass_orders`) as { paid: number; revenue: number; referral: number; portal: number }[];
  // an aggregate always returns one row
  return t!;
}

/** Paid passes and the money collected, for each pass. */
export async function totalsByPass() {
  return (await sql()`
    SELECT pass, count(*)::int AS paid, coalesce(sum(amount), 0)::int AS revenue
    FROM pass_orders WHERE status = 'paid' GROUP BY pass`) as { pass: string; paid: number; revenue: number }[];
}

export interface Student {
  email: string;
  name: string | null;
  /** 'student' (a competition registrant or a college email) or 'team' (the core team's second code) */
  role: "student" | "team";
  joined: string;
  code: string | null;
  /** paid passes bought with their code, and what those buyers paid */
  passes: number;
  sales: number;
  /** what they have earned: 20% of each of those passes' full price */
  earned: number;
}

/**
 * Everyone who has a cashback code, the ones who have earned the most first: students (once they have signed in and
 * their code was made) and core team members.
 */
export async function listStudents(): Promise<Student[]> {
  return (await sql()`
    SELECT m.email, m.name, m.role, c.created_at AS joined, c.code,
           count(r.id) FILTER (WHERE r.status = 'paid')::int AS passes,
           coalesce(sum(r.amount) FILTER (WHERE r.status = 'paid'), 0)::int AS sales,
           coalesce(sum(r.reward) FILTER (WHERE r.status = 'paid'), 0)::int AS earned
    FROM coupons c
    JOIN coupon_members m ON m.email = c.owner_email
    LEFT JOIN coupon_redemptions r ON r.code = c.code
    -- a team member later re-listed as faculty keeps their old cashback code in the table, but it no longer works
    WHERE c.kind = 'student' AND m.role IN ('student', 'team')
    GROUP BY m.email, m.name, m.role, c.created_at, c.code
    ORDER BY earned DESC, passes DESC, c.created_at DESC
    LIMIT 5000`) as Student[];
}
