import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode } from "@/lib/google";
import { createSession, isAllowed, SESSION_COOKIE, SESSION_HOURS, STATE_COOKIE } from "@/lib/session";

/** Where Google sends the visitor back. Signs them in only if the state matches the one we set and they are on the list. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const origin = url.origin;
  const back = (error?: string) => {
    const res = NextResponse.redirect(`${origin}/${error ? `?error=${error}` : ""}`);
    res.cookies.delete({ name: STATE_COOKIE, path: "/api/auth" });
    return res;
  };

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state || state !== request.cookies.get(STATE_COOKIE)?.value) return back("failed");

  try {
    const { email, name } = await exchangeCode(origin, code);
    if (!isAllowed(email)) return back("not_allowed");
    const res = back();
    res.cookies.set(SESSION_COOKIE, createSession(email, name), {
      httpOnly: true,
      secure: origin.startsWith("https://"),
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_HOURS * 3_600,
    });
    return res;
  } catch (err) {
    console.error("[finance/callback]", err);
    return back("failed");
  }
}
