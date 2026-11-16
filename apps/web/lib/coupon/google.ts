/*
 * Google sign-in for /coupon (OAuth 2.0 authorization code flow), server only. Only college accounts get through:
 * Google is asked for organisation accounts only (hd=*, since college emails live on subdomains like
 * nst.rishihood.edu.in), and the callback checks the email is on rishihood.edu.in.
 */

import { env } from "@/lib/env";

export const COLLEGE_DOMAIN = "rishihood.edu.in";

/** A college email: someone@rishihood.edu.in, or on one of its subdomains. */
export const isCollegeEmail = (email: string) => email.endsWith(`@${COLLEGE_DOMAIN}`) || email.endsWith(`.${COLLEGE_DOMAIN}`);

function credentials() {
  const id = env("GOOGLE_CLIENT_ID");
  const secret = env("GOOGLE_CLIENT_SECRET");
  if (!id || !secret) throw new Error("GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are not set");
  return { id, secret };
}

export const redirectUri = (origin: string) => `${origin}/api/coupon/auth/callback`;

export function googleAuthUrl(origin: string, state: string) {
  const params = new URLSearchParams({
    client_id: credentials().id,
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: "openid email profile",
    state,
    hd: "*",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

/**
 * Trades the code from Google's redirect for the signed-in person's email and name. The ID token comes straight from
 * Google's token endpoint over TLS (authenticated with our client secret), so its claims can be read without checking
 * its signature again; the audience, issuer, expiry and verified email are still checked.
 */
export async function exchangeCode(origin: string, code: string): Promise<{ email: string; name: string | null }> {
  const { id, secret } = credentials();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirectUri(origin), grant_type: "authorization_code" }),
    cache: "no-store",
  });
  const data = await res.json();
  if (!res.ok || typeof data.id_token !== "string") throw new Error(`Google token exchange failed: ${data.error ?? res.status}`);

  const claims = JSON.parse(Buffer.from(data.id_token.split(".")[1], "base64url").toString());
  if (claims.aud !== id) throw new Error("ID token is for another client");
  if (claims.iss !== "https://accounts.google.com" && claims.iss !== "accounts.google.com") throw new Error("ID token has the wrong issuer");
  if (typeof claims.exp !== "number" || claims.exp * 1000 < Date.now()) throw new Error("ID token has expired");
  if (claims.email_verified !== true || typeof claims.email !== "string") throw new Error("Google account email is not verified");
  return { email: claims.email.toLowerCase(), name: typeof claims.name === "string" ? claims.name : null };
}
