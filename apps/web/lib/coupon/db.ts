import { randomInt } from "node:crypto";
import { sql } from "@/lib/db";
import { discountedPrice, GENERAL_PASS, type Pass } from "@/lib/pass";

/*
 * The coupon portal's data (tables in scripts/coupon-schema.sql), server only. Faculty and the team get the same: a half
 * code (50% off, 3 uses). Faculty used to also get a free code (100% off, 1 use) and unlimited half uses; a free code
 * made then stays in the table for its history but can no longer be seen or used. The core team also makes custom
 * codes in the portal (apps/portal): no owner, any discount, an optional cap, and their own row is their rule.
 */

export type Role = "faculty" | "team";
export type CouponKind = "free" | "half" | "custom";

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
  /** its pass is in its prefix (passForOrderId in lib/pass.ts) */
  order_id: string;
  buyer_name: string;
  paid_at: string;
}

export const ALLOWANCE: Record<Role, { kind: CouponKind; discount_pct: number; max_uses: number | null }[]> = {
  faculty: [{ kind: "half", discount_pct: 50, max_uses: 3 }],
  team: [{ kind: "half", discount_pct: 50, max_uses: 3 }],
};

export async function getMember(email: string): Promise<Member | null> {
  const rows = (await sql()`SELECT email, role, name FROM coupon_members WHERE email = ${email}`) as Member[];
  return rows[0] ?? null;
}

/** Keeps the name Google gives us, for the dashboard's greeting, unless the list already had one. */
export async function rememberName(email: string, name: string | null) {
  if (name) await sql()`UPDATE coupon_members SET name = ${name} WHERE email = ${email} AND name IS NULL`;
}

/** Codes are 8 characters with no look-alikes (no 0/O, 1/I/L), after a DAMRU- prefix: 31^8, too many to guess. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => `DAMRU-${Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

/**
 * Gives a member the codes their role allows, and brings codes they already have in line with it (a role can change
 * when the lists are reloaded). Safe to call on every visit. A code of a kind the role doesn't allow is left in the
 * table for its history, but can't be used (checkCoupon) or seen (getCoupons).
 */
export async function ensureCoupons(member: Member) {
  for (const a of ALLOWANCE[member.role]) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        await sql()`INSERT INTO coupons (code, owner_email, kind, discount_pct, max_uses)
                    VALUES (${newCode()}, ${member.email}, ${a.kind}, ${a.discount_pct}, ${a.max_uses})
                    ON CONFLICT (owner_email, kind) DO UPDATE SET discount_pct = EXCLUDED.discount_pct, max_uses = EXCLUDED.max_uses`;
        break;
      } catch (err) {
        // the one other way this fails is a code that is already taken: try another
        if (!(err instanceof Error && /coupons_pkey/.test(err.message)) || attempt === 4) throw err;
      }
    }
  }
}

/** The member's usable codes, with their uses so far (coupon_uses() in scripts/coupon-schema.sql is the counting rule). */
export async function getCoupons(member: Member): Promise<Coupon[]> {
  const kinds = ALLOWANCE[member.role].map((a) => a.kind);
  return (await sql()`
    SELECT code, kind, discount_pct, max_uses, coupon_uses(code) AS used
    FROM coupons WHERE owner_email = ${member.email} AND kind = ANY(${kinds})
    ORDER BY discount_pct DESC`) as Coupon[];
}

/** The passes bought with this member's codes, newest first. */
export async function getRedemptions(email: string): Promise<Redemption[]> {
  return (await sql()`
    SELECT r.code, r.order_id, r.buyer_name, r.paid_at
    FROM coupon_redemptions r JOIN coupons c ON c.code = r.code
    WHERE c.owner_email = ${email} AND r.status = 'paid'
    ORDER BY r.paid_at DESC`) as Redemption[];
}

// ---- using a code on a pass ----
// What a faculty or team code is worth always comes from its owner's current role (ALLOWANCE), never from the stored row
// alone; a custom code's worth is its row, while it is active. Uses are counted by coupon_uses(): paid, or reserved and
// recent enough that the order might still be paid.

/** A code as typed ("damru-ab3k7m2q", " AB3K7M2Q ") in its stored form, or null if it can't be one. */
export function normalizeCode(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const code = input.toUpperCase().replace(/\s+/g, "");
  const full = code.startsWith("DAMRU-") ? code : `DAMRU-${code}`;
  return /^DAMRU-[A-Z0-9]{8}$/.test(full) ? full : null;
}

/**
 * The caller's IP, for counting wrong codes. On Vercel the first x-forwarded-for entry is the client's address as Vercel
 * saw it (Vercel sets the header itself, so a caller can't make up a new one per try).
 */
export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

/** Wrong codes allowed from one IP within the window, before checking codes is refused for a while. */
const ATTEMPT_LIMIT = 10;
const ATTEMPT_WINDOW = "15 minutes";

export interface ValidCoupon {
  code: string;
  /** the owner's role, or null for a custom code */
  role: Role | null;
  discountPct: number;
  maxUses: number | null;
  amount: number;
}
export type CouponCheck = ({ ok: true } & ValidCoupon) | { ok: false; message: string; status: 400 | 429 };

/**
 * Whether a code can be used on a pass for this buyer right now, and what that pass would cost with it (a code's
 * discount comes off whichever pass is bought). `ip` is the caller's address: wrong codes from it are counted, and too
 * many in a short time stop it checking more.
 */
export async function checkCoupon(input: unknown, ip: string, buyerEmail?: string, pass: Pass = GENERAL_PASS): Promise<CouponCheck> {
  const [attempts] = (await sql()`
    SELECT count(*)::int AS fails FROM coupon_failed_attempts
    WHERE ip = ${ip} AND created_at > now() - ${ATTEMPT_WINDOW}::interval`) as { fails: number }[];
  if ((attempts?.fails ?? 0) >= ATTEMPT_LIMIT) return { ok: false, status: 429, message: "Too many wrong codes. Please wait a few minutes and try again." };

  const code = normalizeCode(input);
  const [c] = code
    ? ((await sql()`
        SELECT c.code, c.kind, c.owner_email, m.role, c.discount_pct, c.max_uses, c.active, coupon_uses(c.code) AS used
        FROM coupons c LEFT JOIN coupon_members m ON m.email = c.owner_email
        WHERE c.code = ${code}`) as {
        code: string;
        kind: CouponKind;
        owner_email: string | null;
        role: Role | null;
        discount_pct: number;
        max_uses: number | null;
        active: boolean;
        used: number;
      }[])
    : [];
  const allowance = !c
    ? undefined
    : c.kind === "custom"
      ? c.active
        ? { discount_pct: c.discount_pct, max_uses: c.max_uses }
        : undefined
      : c.role
        ? ALLOWANCE[c.role].find((a) => a.kind === c.kind)
        : undefined;
  if (!c || !allowance) {
    await sql().transaction((db) => [
      db`INSERT INTO coupon_failed_attempts (ip) VALUES (${ip})`,
      db`DELETE FROM coupon_failed_attempts WHERE created_at < now() - interval '1 day'`,
    ]);
    return { ok: false, status: 400, message: "That isn't a valid coupon code." };
  }
  if (buyerEmail && buyerEmail === c.owner_email) return { ok: false, status: 400, message: "A coupon can't be used on your own pass." };
  if (allowance.max_uses !== null && c.used >= allowance.max_uses) return { ok: false, status: 400, message: "This coupon has been used up." };
  return {
    ok: true,
    code: c.code,
    role: c.role,
    discountPct: allowance.discount_pct,
    maxUses: allowance.max_uses,
    amount: discountedPrice(allowance.discount_pct, pass),
  };
}

/**
 * Takes one use of a checked code for an order, atomically: a per-code lock stops two buyers taking the last use at once,
 * and the owner's role (a custom code: still active, same discount), the buyer and the uses are checked again under it. A free pass is stored as paid straight away.
 * Returns false if the code can no longer be used.
 */
export async function reserveCoupon(
  coupon: ValidCoupon,
  r: { orderId: string; name: string; email: string; phone: string },
): Promise<boolean> {
  const status = coupon.amount === 0 ? "paid" : "reserved";
  const [, inserted] = await sql().transaction((db) => [
    db`SELECT pg_advisory_xact_lock(hashtext(${coupon.code}))`,
    db`INSERT INTO coupon_redemptions (code, order_id, buyer_name, buyer_email, buyer_phone, amount, status, paid_at)
       SELECT c.code, ${r.orderId}, ${r.name}, ${r.email}, ${r.phone}, ${coupon.amount}, ${status}, CASE WHEN ${status} = 'paid' THEN now() END
       FROM coupons c LEFT JOIN coupon_members m ON m.email = c.owner_email
       WHERE c.code = ${coupon.code} AND c.owner_email IS DISTINCT FROM ${r.email}
         AND CASE WHEN c.kind = 'custom'
               THEN c.active AND c.discount_pct = ${coupon.discountPct}::int AND (c.max_uses IS NULL OR coupon_uses(c.code) < c.max_uses)
               ELSE m.role = ${coupon.role} AND (${coupon.maxUses}::int IS NULL OR coupon_uses(c.code) < ${coupon.maxUses}::int) END
       RETURNING id`,
  ]);
  return (inserted as unknown[]).length === 1;
}

export interface OrderRedemption {
  code: string;
  order_id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string | null;
  amount: number;
  status: "reserved" | "paid" | "released";
  created_at: string;
}

/** The coupon use behind an order, if it had one. */
export async function getOrderRedemption(orderId: string): Promise<OrderRedemption | null> {
  const rows = (await sql()`
    SELECT code, order_id, buyer_name, buyer_email, buyer_phone, amount, status, created_at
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
