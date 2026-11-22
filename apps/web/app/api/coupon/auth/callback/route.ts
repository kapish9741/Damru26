import { NextResponse, type NextRequest } from "next/server";
import { getMember, joinAsStudent, rememberName } from "@/lib/coupon/db";
import { exchangeCode, isCollegeEmail } from "@/lib/coupon/google";
import { createSession, SESSION_COOKIE, SESSION_DAYS, STATE_COOKIE } from "@/lib/coupon/session";

/*
 * Where Google sends the visitor back. Signs them in if the state matches the one we set and they are eligible: someone
 * on a list (faculty, team, competition registrants) as themselves, or anyone with a college email, who joins as a
 * student on their first sign-in. Anyone else is turned away.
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
    const member = await getMember(email);
    if (member) await rememberName(email, name);
    else if (isCollegeEmail(email)) await joinAsStudent(email, name);
    else return back("not_eligible");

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
