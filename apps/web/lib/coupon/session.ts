import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";

/*
 * The /coupon login: after Google sign-in the server sets one httpOnly cookie holding the email and an expiry, signed
 * with COUPON_SESSION_SECRET (HMAC-SHA256), so it can't be edited or forged in the browser. Server only.
 */

export const SESSION_COOKIE = "damru_coupon";
export const SESSION_DAYS = 7;
/** the one-time value that ties Google's redirect back to the sign-in this browser started */
export const STATE_COOKIE = "damru_coupon_state";

function secret() {
  const s = env("COUPON_SESSION_SECRET");
  if (!s || s.length < 32) throw new Error("COUPON_SESSION_SECRET is not set (any random string of 32+ characters)");
  return s;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function createSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + SESSION_DAYS * 86_400_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** The signed-in email, or null if the cookie is missing, tampered with or expired. */
export function readSession(cookie: string | undefined): string | null {
  if (!cookie) return null;
  const [payload, signature] = cookie.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { email, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof email === "string" && typeof exp === "number" && exp > Date.now() ? email : null;
  } catch {
    return null;
  }
}
