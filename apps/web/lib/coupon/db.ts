import { randomInt } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { discountedPrice } from "@/lib/pass";

/*
 * The coupon portal's data (tables in scripts/coupon-schema.sql), server only. Who gets which codes:
 *   faculty: a free code (100% off, 1 use) and a half code (50% off, unlimited uses)
 *   team:    a half code (50% off, 3 uses)
 */

export type Role = "faculty" | "team";
export type CouponKind = "free" | "half";

export interface Member {
  email: string;
  role: Role;
  name: string | null;
}

export interface Coupon {
  code: string;
  kind: CouponKind;
  discount_pct: number;
  /** null: unlimited */
  max_uses: number | null;
  /** paid and in-progress uses (a use in progress holds its slot until the payment finishes or its order closes) */
  used: number;
}

export interface Redemption {
  code: string;
  buyer_name: string;
  paid_at: string;
}

export const ALLOWANCE: Record<Role, { kind: CouponKind; discount_pct: number; max_uses: number | null }[]> = {
  faculty: [
    { kind: "free", discount_pct: 100, max_uses: 1 },
    { kind: "half", discount_pct: 50, max_uses: null },
  ],
  team: [{ kind: "half", discount_pct: 50, max_uses: 3 }],
};

let client: ReturnType<typeof neon> | null = null;
function sql() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  client ??= neon(process.env.DATABASE_URL);
  return client;
}

export async function getMember(email: string): Promise<Member | null> {
  const rows = (await sql()`SELECT email, role, name FROM coupon_members WHERE email = ${email}`) as Member[];
  return rows[0] ?? null;
}

/** Keeps the name Google gives us, for the dashboard's greeting, unless the list already had one. */
export async function rememberName(email: string, name: string | null) {
  if (name) await sql()`UPDATE coupon_members SET name = ${name} WHERE email = ${email} AND name IS NULL`;
}

/** Codes are 6 characters with no look-alikes (no 0/O, 1/I/L), after a DAMRU- prefix. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => `DAMRU-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

/** Gives a member the codes their role allows, if they don't have them yet. Safe to call on every visit. */
export async function ensureCoupons(member: Member) {
  for (const a of ALLOWANCE[member.role]) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await sql()`INSERT INTO coupons (code, owner_email, kind, discount_pct, max_uses)
                    VALUES (${newCode()}, ${member.email}, ${a.kind}, ${a.discount_pct}, ${a.max_uses})
                    ON CONFLICT (owner_email, kind) DO NOTHING`;
        break;
      } catch (err) {
        // the one other way this fails is a code that is already taken: try another
        if (!(err instanceof Error && /coupons_pkey/.test(err.message)) || attempt === 4) throw err;
      }
    }
  }
}

export async function getCoupons(email: string): Promise<Coupon[]> {
  return (await sql()`
    SELECT c.code, c.kind, c.discount_pct, c.max_uses,
           (SELECT count(*) FROM coupon_redemptions r WHERE r.code = c.code
              AND (r.status = 'paid' OR (r.status = 'reserved' AND r.created_at > now() - interval '20 minutes')))::int AS used
    FROM coupons c WHERE c.owner_email = ${email}
    ORDER BY c.discount_pct DESC`) as Coupon[];
}

/** The passes bought with this member's codes, newest first. */
export async function getRedemptions(email: string): Promise<Redemption[]> {
  return (await sql()`
    SELECT r.code, r.buyer_name, r.paid_at
    FROM coupon_redemptions r JOIN coupons c ON c.code = r.code
    WHERE c.owner_email = ${email} AND r.status = 'paid'
    ORDER BY r.paid_at DESC`) as Redemption[];
}

// ---- using a code on a General Pass ----
// A use counts against max_uses once paid, or while reserved and younger than 20 minutes: Cashfree closes an unpaid
// order after 16, so an abandoned checkout frees its slot by itself.

/** A code as typed ("damru-ab3k7m", " AB3K7M ") in its stored form, or null if it can't be one. */
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.toUpperCase().replace(/\s+/g, "");
  const full = code.startsWith("DAMRU-") ? code : `DAMRU-${code}`;
  return /^DAMRU-[A-Z0-9]{6}$/.test(full) ? full : null;
}

export type CouponCheck = { ok: true; code: string; discountPct: number; amount: number } | { ok: false; message: string };

/** Whether a code can be used on a pass for this buyer right now, and what the pass would cost with it. */
export async function checkCoupon(input: unknown, buyerEmail?: string): Promise<CouponCheck> {
  const code = normalizeCode(input);
  if (!code) return { ok: false, message: "That isn't a valid coupon code." };
  const [c] = (await sql()`
    SELECT c.code, c.owner_email, c.discount_pct, c.max_uses,
           (SELECT count(*) FROM coupon_redemptions r WHERE r.code = c.code
              AND (r.status = 'paid' OR (r.status = 'reserved' AND r.created_at > now() - interval '20 minutes')))::int AS used
    FROM coupons c WHERE c.code = ${code}`) as { code: string; owner_email: string; discount_pct: number; max_uses: number | null; used: number }[];
  if (!c) return { ok: false, message: "That isn't a valid coupon code." };
  if (buyerEmail && buyerEmail === c.owner_email) return { ok: false, message: "A coupon can't be used on your own pass." };
  if (c.max_uses !== null && c.used >= c.max_uses) return { ok: false, message: "This coupon has been used up." };
  return { ok: true, code: c.code, discountPct: c.discount_pct, amount: discountedPrice(c.discount_pct) };
}

/**
 * Takes one use of a code for an order, atomically: a per-code lock stops two buyers taking the last use at once, and
 * the code, owner and uses are checked again under it. A free pass is stored as paid straight away. Returns false if the
 * code can no longer be used.
 */
export async function reserveCoupon(r: {
  code: string;
  discountPct: number;
  orderId: string;
  name: string;
  email: string;
  phone: string;
  amount: number;
}): Promise<boolean> {
  const status = r.amount === 0 ? "paid" : "reserved";
  const db = sql();
  const [, inserted] = await db.transaction([
    db`SELECT pg_advisory_xact_lock(hashtext(${r.code}))`,
    db`INSERT INTO coupon_redemptions (code, order_id, buyer_name, buyer_email, buyer_phone, amount, status, paid_at)
       SELECT c.code, ${r.orderId}, ${r.name}, ${r.email}, ${r.phone}, ${r.amount}, ${status}, CASE WHEN ${status} = 'paid' THEN now() END
       FROM coupons c
       WHERE c.code = ${r.code} AND c.discount_pct = ${r.discountPct} AND c.owner_email <> ${r.email}
         AND (c.max_uses IS NULL OR c.max_uses > (
           SELECT count(*) FROM coupon_redemptions x WHERE x.code = c.code
             AND (x.status = 'paid' OR (x.status = 'reserved' AND x.created_at > now() - interval '20 minutes'))))
       RETURNING id`,
  ]);
  return (inserted as unknown[]).length === 1;
}

export interface OrderRedemption {
  code: string;
  order_id: string;
  buyer_name: string;
  buyer_email: string;
  amount: number;
  status: "reserved" | "paid" | "released";
  created_at: string;
}

/** The coupon use behind an order, if it had one. */
export async function getOrderRedemption(orderId: string): Promise<OrderRedemption | null> {
  const rows = (await sql()`
    SELECT code, order_id, buyer_name, buyer_email, amount, status, created_at
    FROM coupon_redemptions WHERE order_id = ${orderId}`) as OrderRedemption[];
  return rows[0] ?? null;
}

/** The order was paid (checked with Cashfree first): the use is final, even if its reservation had lapsed. */
export async function markRedemptionPaid(orderId: string) {
  await sql()`UPDATE coupon_redemptions SET status = 'paid', paid_at = now() WHERE order_id = ${orderId} AND status <> 'paid'`;
}

/** The order can no longer be paid: give the use back. */
export async function releaseRedemption(orderId: string) {
  await sql()`UPDATE coupon_redemptions SET status = 'released' WHERE order_id = ${orderId} AND status = 'reserved'`;
}
