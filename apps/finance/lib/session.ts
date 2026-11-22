import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/*
 * Who is signed in to the finance portal. Server only.
 *
 *   FINANCE_EMAILS          the Google accounts allowed in, comma-separated (the finance team: 3 or 4 people)
 *   FINANCE_SESSION_SECRET  any random string of 32+ characters, used to sign the session cookie
 *
 * After Google sign-in the server sets one httpOnly, SameSite=Lax cookie holding the email, name and an expiry, signed
 * with HMAC-SHA256 so it can't be edited or forged. The email is checked against FINANCE_EMAILS at sign-in and again on
 * every page, so taking someone off the list shuts them out straight away.
 */

export const SESSION_COOKIE = "damru_finance";
export const SESSION_HOURS = 12;
/** the one-time value that ties Google's redirect back to the sign-in this browser started */
export const STATE_COOKIE = "damru_finance_state";

function secret() {
  const s = env("FINANCE_SESSION_SECRET");
  if (!s || s.length < 32) throw new Error("FINANCE_SESSION_SECRET is not set (any random string of 32+ characters)");
  return s;
}

/** Whether this Google account is on the finance team's list. */
export const isAllowed = (email: string) =>
  (env("FINANCE_EMAILS") ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function createSession(email: string, name: string | null) {
  const payload = Buffer.from(JSON.stringify({ email, name, exp: Date.now() + SESSION_HOURS * 3_600_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export interface FinanceUser {
  email: string;
  name: string | null;
}

/** The signed-in finance team member, or null if the cookie is missing, tampered with, expired or no longer on the list. */
export async function currentUser(): Promise<FinanceUser | null> {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  const [payload, signature] = cookie.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { email, name, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof email !== "string" || typeof exp !== "number" || exp <= Date.now() || !isAllowed(email)) return null;
    return { email, name: typeof name === "string" ? name : null };
  } catch {
    return null;
  }
}
