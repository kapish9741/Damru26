import { NextResponse, type NextRequest } from "next/server";
import { getMember, rememberName } from "@/lib/coupon/db";
import { exchangeCode, isCollegeEmail } from "@/lib/coupon/google";
import { createSession, SESSION_COOKIE, SESSION_DAYS, STATE_COOKIE } from "@/lib/coupon/session";

/*
 * Where Google sends the visitor back. Signs them in only if the state matches the one we set, the account is a
 * college email and it is on the faculty or team list.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = url.origin;
  const back = (error?: string) => {
    const res = NextResponse.redirect(`${origin}/coupon${error ? `?error=${error}` : ""}`);
    res.cookies.delete({ name: STATE_COOKIE, path: "/api/coupon/auth" });
    return res;
  };

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state || state !== request.cookies.get(STATE_COOKIE)?.value) return back("failed");

  try {
    const { email, name } = await exchangeCode(origin, code);
    if (!isCollegeEmail(email)) return back("not_college");
    const member = await getMember(email);
    if (!member) return back("not_listed");
    await rememberName(email, name);

    const res = back();
    res.cookies.set(SESSION_COOKIE, createSession(email), {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 86_400,
    });
    return res;
  } catch (err) {
    console.error("[coupon/callback]", err);
    return back("failed");
  }
}
