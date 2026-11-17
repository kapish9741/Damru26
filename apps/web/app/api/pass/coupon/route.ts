import { checkCoupon, clientIp } from "@/lib/coupon/db";

/*
 * Checks a coupon code for the General Pass checkout and returns the price with it, so the buyer sees it before paying.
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

  try {
    const check = await checkCoupon(body.code, clientIp(request), email || undefined);
    if (!check.ok) return Response.json({ message: check.message }, { status: check.status });
    return Response.json({ code: check.code, discountPct: check.discountPct, amount: check.amount });
  } catch (err) {
    console.error("[pass/coupon]", err);
    return Response.json({ message: "Couldn't check the coupon. Please try again." }, { status: 500 });
  }
}
