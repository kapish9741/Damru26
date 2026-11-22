import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { sql } from "@/lib/db";
import { env } from "@/lib/env";

/*
 * The finance portal's one login: an ID and password (the core team portal's approach). Server only.
 *
 *   FINANCE_ADMIN_ID        the ID to sign in with
 *   FINANCE_PASSWORD_HASH   the password's scrypt hash, never the password itself (make it with scripts/hash-password.mjs)
 *   FINANCE_SESSION_SECRET  any random string of 32+ characters, used to sign the session cookie
 *
 * A signed-in browser holds one httpOnly, SameSite=Strict cookie with the ID and an expiry, signed with HMAC-SHA256 so it
 * can't be edited or forged. The signature also covers a fingerprint of the password hash, so setting a new password
 * signs every browser out. Every sign-in attempt is counted per IP (in the core team portal's portal_login_attempts
 * table, under a "finance:" key so the two portals are counted apart) before the password is checked, so even attempts
 * sent all at once stop after ATTEMPT_LIMIT.
 */

export const SESSION_COOKIE = "damru_finance";
export const SESSION_HOURS = 12;
const ATTEMPT_LIMIT = 5;
const ATTEMPT_WINDOW = "15 minutes";

function secret() {
  const s = env("FINANCE_SESSION_SECRET");
  if (!s || s.length < 32) throw new Error("FINANCE_SESSION_SECRET is not set (any random string of 32+ characters)");
  return s;
}

/** scrypt:N:r:p:salt:hash (base64url), as scripts/hash-password.mjs writes it */
function passwordHash() {
  const h = env("FINANCE_PASSWORD_HASH");
  const parts = h?.split(":");
  if (!parts || parts.length !== 6 || parts[0] !== "scrypt") throw new Error("FINANCE_PASSWORD_HASH is not set (make it with scripts/hash-password.mjs)");
  const [, N, r, p, salt, hash] = parts;
  return { raw: h!, N: Number(N), r: Number(r), p: Number(p), salt: Buffer.from(salt!, "base64url"), hash: Buffer.from(hash!, "base64url") };
}

function adminId() {
  const id = env("FINANCE_ADMIN_ID");
  if (!id) throw new Error("FINANCE_ADMIN_ID is not set");
  return id.toLowerCase();
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");
/** compared as HMACs, so the time taken says nothing about how much of the ID was right */
const sameId = (given: string) => timingSafeEqual(Buffer.from(sign(given.toLowerCase())), Buffer.from(sign(adminId())));
/** changes whenever the password does, which voids every session made with the old one */
const passwordVersion = () => createHmac("sha256", secret()).update(passwordHash().raw).digest("base64url").slice(0, 16);

async function passwordMatches(password: string) {
  const { N, r, p, salt, hash } = passwordHash();
  const given = await new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, hash.length, { N, r, p, maxmem: 256 * N * r }, (err, key) => (err ? reject(err) : resolve(key))),
  );
  return timingSafeEqual(given, hash);
}

/** The caller's IP. On Vercel the first x-forwarded-for entry is set by Vercel itself, so a caller can't make up a new one per try. */
async function clientIp() {
  return `finance:${(await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"}`;
}

export type LoginResult = { ok: true; session: string } | { ok: false; message: string };

export async function logIn(id: string, password: string): Promise<LoginResult> {
  const ip = await clientIp();
  // the attempt is recorded before it is counted, under a per-IP lock, so attempts sent at the same moment are counted
  // one after another instead of all reading the same count
  const [, , [attempts]] = (await sql().transaction((db) => [
    db`SELECT pg_advisory_xact_lock(hashtext(${ip}))`,
    db`INSERT INTO portal_login_attempts (ip) VALUES (${ip})`,
    db`SELECT count(*)::int AS tries FROM portal_login_attempts WHERE ip = ${ip} AND created_at > now() - ${ATTEMPT_WINDOW}::interval`,
  ])) as [unknown, unknown, { tries: number }[]];
  if ((attempts?.tries ?? 0) > ATTEMPT_LIMIT) return { ok: false, message: "Too many wrong passwords. Please wait 15 minutes and try again." };

  // the password is always checked, even for a wrong ID, so both take the same time
  const passwordOk = await passwordMatches(password);
  if (!sameId(id) || !passwordOk) {
    await sql()`DELETE FROM portal_login_attempts WHERE created_at < now() - interval '1 day'`;
    return { ok: false, message: "That ID or password isn't right." };
  }
  await sql()`DELETE FROM portal_login_attempts WHERE ip = ${ip}`;
  const payload = Buffer.from(JSON.stringify({ id: adminId(), v: passwordVersion(), exp: Date.now() + SESSION_HOURS * 3_600_000 })).toString("base64url");
  return { ok: true, session: `${payload}.${sign(payload)}` };
}

export interface FinanceUser {
  /** the ID signed in with */
  name: string;
}

/** The signed-in user, or null if the cookie is missing, tampered with, expired or from before a password change. */
export async function currentUser(): Promise<FinanceUser | null> {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  const [payload, signature] = cookie.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { id, v, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return id === adminId() && v === passwordVersion() && typeof exp === "number" && exp > Date.now() ? { name: id } : null;
  } catch {
    return null;
  }
}
