import { toggleCouponAction } from "@/app/actions";
import CopyButton from "@/components/CopyButton";
import CreateCouponForm from "@/components/CreateCouponForm";
import Shell from "@/components/Shell";
import SignIn from "@/components/SignIn";
import { listCoupons } from "@/lib/data";
import { PASSES, priceWith, rupees } from "@/lib/price";
import { currentAdmin } from "@/lib/session";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

export default async function CouponsPage() {
  const admin = await currentAdmin();
  if (!admin) return <SignIn />;
  const coupons = await listCoupons();

  return (
    <Shell admin={admin} active="/">
      <CreateCouponForm />

      <section className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-[28px] leading-none text-plum">Codes</h2>
          <p className="text-[14px] text-ink/70">
            {coupons.length} {coupons.length === 1 ? "code" : "codes"}
          </p>
        </div>

        {coupons.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-plum/25 px-4 py-6 text-center text-[15px] text-ink/70">No codes yet. Make one above.</p>
        ) : (
          <div className="relative mt-4 overflow-x-auto rounded-xl border border-plum/15 bg-paper">
            <table className="w-full min-w-[760px] text-left text-[14px]">
              <thead className="border-b border-plum/15 font-label text-[13px] text-plum">
                <tr>
                  <th className="px-4 py-3 font-normal">Code</th>
                  <th className="px-4 py-3 font-normal">
                    Discount <span className="text-[12px] text-ink/60">({PASSES.map((p) => p.name).join(" / ")})</span>
                  </th>
                  <th className="px-4 py-3 font-normal">Used</th>
                  <th className="px-4 py-3 font-normal">For</th>
                  <th className="px-4 py-3 font-normal">Made by</th>
                  <th className="px-4 py-3 font-normal">
                    <span className="sr-only">On or off</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-plum/10">
                {coupons.map((c) => {
                  const full = c.max_uses !== null && c.used >= c.max_uses;
                  return (
                    <tr key={c.code} className={c.active ? "" : "text-ink/50"}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <code className={`font-mono text-[15px] font-bold tracking-[0.06em] ${c.active ? "" : "line-through"}`}>{c.code}</code>
                          {c.active && <CopyButton text={c.code} />}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold">{c.discount_pct}%</span>
                        <span className="ml-1.5 text-ink/60">
                          {c.discount_pct === 100 ? "free" : PASSES.map((p) => rupees(priceWith(c.discount_pct, p.price))).join(" / ")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {c.paid}
                        {c.used > c.paid && <span className="text-ink/60"> (+{c.used - c.paid} paying)</span>} / {c.max_uses ?? "∞"}
                        {full && <span className="ml-2 rounded bg-plum/10 px-1.5 py-0.5 text-[12px] text-plum">Full</span>}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-3" title={c.label ?? undefined}>
                        {c.label ?? <span className="text-ink/40">—</span>}
                      </td>
                      <td className="px-4 py-3 text-ink/70">
                        <span className="block max-w-[200px] truncate" title={c.created_by ?? undefined}>
                          {c.created_by}
                        </span>
                        <span className="text-[12px]">{date(c.created_at)}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form action={toggleCouponAction}>
                          <input type="hidden" name="code" value={c.code} />
                          <input type="hidden" name="active" value={String(!c.active)} />
                          <button type="submit" className="rounded-md border border-plum/30 px-3 py-1 text-[13px] text-plum transition hover:bg-plum/10">
                            {c.active ? "Turn off" : "Turn on"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-[13px] text-ink/60">
          A code that is turned off stops working at checkout straight away. Passes already bought with it stay valid.
        </p>
      </section>
    </Shell>
  );
}
