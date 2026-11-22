import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import { listOrders, orderTotals, totalsByPass, type OrderStatus } from "@/lib/data";
import { PASSES, passName, rupees, type PassId } from "@/lib/price";
import { currentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Purchases" };

const FILTERS: { value: OrderStatus | null; label: string }[] = [
  { value: null, label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Paying now" },
  { value: "unpaid", label: "Not paid" },
  { value: "failed", label: "Failed" },
];

const BADGE: Record<OrderStatus, { label: string; className: string }> = {
  paid: { label: "Paid", className: "bg-[#1f6b34]/12 text-[#1f6b34]" },
  pending: { label: "Paying now", className: "bg-[#9a6400]/12 text-[#7a4f00]" },
  unpaid: { label: "Not paid", className: "bg-ink/8 text-ink/70" },
  failed: { label: "Failed", className: "bg-[#a3262a]/10 text-[#a3262a]" },
};

const PASS_FILTERS: { value: PassId | null; label: string }[] = [{ value: null, label: "All passes" }, ...PASSES.map((p) => ({ value: p.id, label: p.name }))];

/** The page's URL with these filters (either left out when it is "all") */
const filtered = (status: OrderStatus | null, pass: PassId | null) => {
  const q = new URLSearchParams({ ...(status && { status }), ...(pass && { pass }) }).toString();
  return q ? `/purchases?${q}` : "/purchases";
};

const ROLE = { faculty: "faculty", team: "team", student: "student" } as const;

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function PurchasesPage({ searchParams }: { searchParams: Promise<{ status?: string; pass?: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/");
  const { status: rawStatus, pass: rawPass } = await searchParams;
  const status = FILTERS.find((f) => f.value === rawStatus)?.value ?? null;
  const pass = PASS_FILTERS.find((f) => f.value === rawPass)?.value ?? null;
  const [orders, totals, byPass] = await Promise.all([listOrders(status, pass), orderTotals(), totalsByPass()]);

  const stats = [
    ["Passes sold", totals.paid.toLocaleString("en-IN")],
    ["Collected", rupees(totals.revenue)],
    ["With a referral code", totals.referral.toLocaleString("en-IN")],
    ["With a portal code", totals.portal.toLocaleString("en-IN")],
  ];

  return (
    <Shell user={user} active="/purchases">
      <h1 className="font-display text-[34px] leading-none text-plum">Pass purchases</h1>
      <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {/* "Not paid" stays reachable through the filter below */}
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-plum/15 bg-paper px-4 py-3">
            <dt className="font-label text-[13px] text-plum/80">{label}</dt>
            <dd className="mt-0.5 text-[26px] font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PASSES.map((p) => {
          const t = byPass.find((b) => b.pass === p.id);
          return (
            <div key={p.id} className="flex items-baseline justify-between gap-3 rounded-xl border border-plum/15 bg-paper px-4 py-2.5">
              <dt className="font-label text-[14px] text-plum/80">{p.name}</dt>
              <dd className="tabular-nums">
                <span className="text-[20px] font-semibold">{(t?.paid ?? 0).toLocaleString("en-IN")}</span>
                <span className="ml-2 text-[14px] text-ink/65">{rupees(t?.revenue ?? 0)}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      <nav className="mt-8 flex flex-wrap gap-1.5" aria-label="Filter by pass">
        {PASS_FILTERS.map((f) => (
          <Link
            key={f.label}
            href={filtered(status, f.value)}
            aria-current={f.value === pass ? "page" : undefined}
            className="rounded-md border border-plum/25 px-3 py-1 text-[14px] transition hover:bg-plum/10 aria-[current=page]:border-plum aria-[current=page]:bg-plum aria-[current=page]:text-gold"
          >
            {f.label}
          </Link>
        ))}
      </nav>
      <nav className="mt-2 flex flex-wrap gap-1.5" aria-label="Filter by payment">
        {FILTERS.map((f) => (
          <Link
            key={f.label}
            href={filtered(f.value, pass)}
            aria-current={f.value === status ? "page" : undefined}
            className="rounded-md border border-plum/25 px-3 py-1 text-[14px] transition hover:bg-plum/10 aria-[current=page]:border-plum aria-[current=page]:bg-plum aria-[current=page]:text-gold"
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-plum/25 px-4 py-6 text-center text-[15px] text-ink/70">No orders here yet.</p>
      ) : (
        <div className="relative mt-4 overflow-x-auto rounded-xl border border-plum/15 bg-paper">
          <table className="w-full min-w-[980px] text-left text-[14px]">
            <thead className="border-b border-plum/15 font-label text-[13px] text-plum">
              <tr>
                <th className="px-4 py-3 font-normal">Buyer</th>
                <th className="px-4 py-3 font-normal">Pass</th>
                <th className="px-4 py-3 font-normal">Phone</th>
                <th className="px-4 py-3 font-normal">Amount</th>
                <th className="px-4 py-3 font-normal">Coupon</th>
                <th className="px-4 py-3 font-normal">Payment</th>
                <th className="px-4 py-3 font-normal">Ordered</th>
                <th className="px-4 py-3 font-normal">Order ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-plum/10">
              {orders.map((o) => (
                <tr key={o.order_id}>
                  <td className="px-4 py-3">
                    <span className="block font-medium">{o.buyer_name}</span>
                    <span className="text-[13px] text-ink/65">{o.buyer_email}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{passName(o.pass)}</td>
                  <td className="px-4 py-3 tabular-nums">{o.buyer_phone ?? "—"}</td>
                  <td className="px-4 py-3 tabular-nums">{rupees(o.amount)}</td>
                  <td className="px-4 py-3">
                    {o.coupon ? (
                      <>
                        <span className="block font-mono text-[13px]">{o.coupon}</span>
                        {o.coupon_type === "portal" ? (
                          <span className="block text-[12px] text-ink/60">Core team code</span>
                        ) : (
                          <span className="block max-w-[220px] text-[12px] text-ink/60">
                            Referred by{" "}
                            <span className="font-medium text-ink/85" title={o.referrer_email ?? undefined}>
                              {o.referrer_name ?? o.referrer_email ?? "a removed member"}
                            </span>
                            {o.referrer_role && ` (${ROLE[o.referrer_role]})`}
                            {o.reward !== null && <span className="block font-medium text-[#1f6b34]">Earns {rupees(o.reward)}</span>}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-ink/40">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-[13px] font-medium ${BADGE[o.status].className}`}>{BADGE[o.status].label}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink/70">{when(o.created_at)}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-ink/60">{o.order_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[13px] text-ink/60">
        Orders made before this record started (19 Nov 2026) without a coupon are only in the Cashfree dashboard. &quot;Not paid&quot; means the buyer
        left the payment page without paying.
      </p>
    </Shell>
  );
}
