import Shell from "@/components/Shell";
import SignIn from "@/components/SignIn";
import { listStudents } from "@/lib/data";
import { PASSES, rupees } from "@/lib/price";
import { currentUser } from "@/lib/session";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** Students earn this share of a pass's full price (keep in step with STUDENT_REWARD_PCT in apps/web/lib/coupon/db.ts). */
const REWARD_PCT = 20;

export default async function StudentsPage() {
  const user = await currentUser();
  if (!user) return <SignIn />;

  const students = await listStudents();
  const earning = students.filter((s) => s.passes > 0);
  const totals = [
    ["Referrers with a code", students.length.toLocaleString("en-IN")],
    ["With a sale", earning.length.toLocaleString("en-IN")],
    ["Passes sold with them", earning.reduce((n, s) => n + s.passes, 0).toLocaleString("en-IN")],
    ["Owed in cashback", rupees(earning.reduce((n, s) => n + s.earned, 0))],
  ];

  return (
    <Shell user={user} active="/">
      <h1 className="font-display text-[34px] leading-none text-plum">Cashback referrals</h1>
      <p className="mt-2 max-w-3xl text-[15px] text-ink/75">
        Students (competition registrants and anyone with a college email) and the core team get a code for {REWARD_PCT}% off any pass, and earn {REWARD_PCT}% of
        the pass&apos;s full price for every paid pass bought with it ({PASSES.map((p) => `${p.name}: ${rupees(Math.round((p.price * REWARD_PCT) / 100))}`).join(" · ")}).
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {totals.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-plum/15 bg-paper px-4 py-3">
            <dt className="font-label text-[13px] text-plum/80">{label}</dt>
            <dd className="mt-0.5 text-[26px] font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      {students.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-plum/25 px-4 py-6 text-center text-[15px] text-ink/70">No one has a cashback code yet: codes are made when someone signs in to /coupon.</p>
      ) : (
        <div className="relative mt-6 overflow-x-auto rounded-xl border border-plum/15 bg-paper">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead className="border-b border-plum/15 font-label text-[13px] text-plum">
              <tr>
                <th className="px-4 py-3 font-normal">Referrer</th>
                <th className="px-4 py-3 font-normal">Code</th>
                <th className="px-4 py-3 font-normal">Passes sold</th>
                <th className="px-4 py-3 font-normal">Buyers paid</th>
                <th className="px-4 py-3 font-normal">Earned</th>
                <th className="px-4 py-3 font-normal">Code made</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-plum/10">
              {students.map((s) => (
                <tr key={s.email} className={s.passes > 0 ? "" : "text-ink/55"}>
                  <td className="px-4 py-3">
                    <span className="block font-medium">{s.name ?? "—"}</span>
                    <span className="text-[13px] text-ink/65">{s.email}</span>
                    {s.role === "team" && <span className="ml-2 rounded bg-plum/10 px-1.5 py-0.5 text-[12px] text-plum">Core team</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-[13px]">{s.code ?? "—"}</td>
                  <td className="px-4 py-3 tabular-nums">{s.passes}</td>
                  <td className="px-4 py-3 tabular-nums">{rupees(s.sales)}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{rupees(s.earned)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink/70">{date(s.joined)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[13px] text-ink/60">
        Only paid passes count. Paying students out happens outside this portal: this is the record of what each has earned.
      </p>
    </Shell>
  );
}
