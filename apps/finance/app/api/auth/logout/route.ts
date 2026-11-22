import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

/** Signs out (a POST, so a link elsewhere can't sign anyone out) and goes back to the sign-in page. */
export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/", request.url), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
