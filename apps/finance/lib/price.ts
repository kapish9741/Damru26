/**
 * The passes and their prices in rupees: keep in step with PASSES in apps/web/lib/pass.ts (they are only shown here).
 * The ids are what pass_orders.pass holds ('general' for both days, the only pass before the day passes).
 */
export const PASSES = [
  { id: "day1", name: "Day 1", price: 400 },
  { id: "day2", name: "Day 2", price: 600 },
  { id: "general", name: "Both days", price: 800 },
] as const;
export type PassId = (typeof PASSES)[number]["id"];
export const passName = (id: string) => PASSES.find((p) => p.id === id)?.name ?? id;
export const priceWith = (discountPct: number, price: number) => Math.round((price * (100 - discountPct)) / 100);
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
