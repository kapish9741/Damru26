/** The General Pass price in rupees: keep in step with GENERAL_PASS.price in apps/web/lib/pass.ts (it is only shown here). */
export const PASS_PRICE = 800;
export const priceWith = (discountPct: number) => Math.round((PASS_PRICE * (100 - discountPct)) / 100);
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
