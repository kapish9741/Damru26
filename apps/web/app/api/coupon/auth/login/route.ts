import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { googleAuthUrl } from "@/lib/coupon/google";
import { STATE_COOKIE } from "@/lib/coupon/session";

/** Sends the visitor to Google's sign-in, with a one-time state value that the callback checks (stops forged logins). */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const state = randomBytes(16).toString("base64url");
  try {
    const res = NextResponse.redirect(googleAuthUrl(origin, state));
    res.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/api/coupon/auth",
      maxAge: 600,
    });
    return res;
  } catch (err) {
    console.error("[coupon/login]", err);
    return NextResponse.redirect(`${origin}/coupon?error=failed`);
  }
}
