import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/coupon/session";

/** Signs out (a POST, so a link elsewhere can't sign anyone out) and goes back to /coupon. */
export async function POST(request: Request) {
  const res = NextResponse.redirect(new URL("/coupon", request.url), 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
