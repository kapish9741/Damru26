import { checkCoupon, clientIp } from "@/lib/coupon/db";
import { GENERAL_PASS, getPass } from "@/lib/pass";

/*
 * Checks a coupon code for the pass checkout and returns that pass's price with it, so the buyer sees it before paying.
 * Nothing is reserved here: the order route checks the code again and takes the use, and charges its own price. Wrong
 * codes are counted per IP, and too many in a short time are refused (429), so codes can't be found by guessing.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid request." }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : undefined;
  // a page loaded before the day passes existed sends no pass: that was always the both-days pass
  const pass = body.pass === undefined ? GENERAL_PASS : getPass(body.pass);
  if (!pass) return Response.json({ message: "Please choose a pass." }, { status: 400 });

  try {
    const check = await checkCoupon(body.code, clientIp(request), email || undefined, pass);
    if (!check.ok) return Response.json({ message: check.message }, { status: check.status });
    return Response.json({ code: check.code, discountPct: check.discountPct, amount: check.amount, pass: pass.id });
  } catch (err) {
    console.error("[pass/coupon]", err);
    return Response.json({ message: "Couldn't check the coupon. Please try again." }, { status: 500 });
  }
}
