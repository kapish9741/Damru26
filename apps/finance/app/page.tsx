import Shell from "@/components/Shell";
import { listStudents } from "@/lib/data";
import { PASSES, rupees } from "@/lib/price";
import { currentUser } from "@/lib/session";

const ERRORS: Record<string, string> = {
  not_allowed: "This Google account isn't on the finance team's list.",
  failed: "Sign-in didn't work. Please try again.",
};

const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** Students earn this share of a pass's full price (keep in step with STUDENT_REWARD_PCT in apps/web/lib/coupon/db.ts). */
const REWARD_PCT = 20;

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await currentUser();
  if (!user) {
    const { error } = await searchParams;
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <section className="w-full max-w-sm rounded-xl border border-plum/15 bg-paper p-7 shadow-[0_8px_24px_rgba(74,20,36,0.08)]">
          <p className="font-label text-[14px] tracking-[0.14em] text-plum/75">Damru &apos;26</p>
          <h1 className="mt-1 font-display text-[34px] leading-none text-plum">Finance</h1>
          <p className="mt-3 text-[16px] leading-snug">Pass sales and what each student referrer has earned. For the finance team only.</p>
          {error && ERRORS[error] && (
            <p role="alert" className="mt-4 rounded-md border border-[#a3262a]/30 bg-[#a3262a]/10 px-3 py-2 text-[15px] text-[#7a1418]">
              {ERRORS[error]}
            </p>
          )}
          {/* a full navigation on purpose: it leaves the site for Google's sign-in page */}
          <a
            href="/api/auth/login"
            className="mt-6 block rounded-md bg-plum px-5 py-2.5 text-center font-label text-[16px] text-gold shadow-[0_3px_0_var(--color-plum-dark)] transition hover:bg-[#5c1a2e]"
          >
            Sign in with Google
          </a>
        </section>
      </main>
    );
  }

  const students = await listStudents();
  const earning = students.filter((s) => s.passes > 0);
  const totals = [
    ["Student referrers", students.length.toLocaleString("en-IN")],
    ["With a sale", earning.length.toLocaleString("en-IN")],
    ["Passes sold by students", earning.reduce((n, s) => n + s.passes, 0).toLocaleString("en-IN")],
    ["Owed to students", rupees(earning.reduce((n, s) => n + s.earned, 0))],
  ];

  return (
    <Shell user={user} active="/">
      <h1 className="font-display text-[34px] leading-none text-plum">Student referrals</h1>
      <p className="mt-2 max-w-3xl text-[15px] text-ink/75">
        Anyone outside the faculty and team list gets a code for {REWARD_PCT}% off any pass, and earns {REWARD_PCT}% of the pass&apos;s full price for every paid
        pass bought with it ({PASSES.map((p) => `${p.name}: ${rupees(Math.round((p.price * REWARD_PCT) / 100))}`).join(" · ")}).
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
        <p className="mt-6 rounded-lg border border-dashed border-plum/25 px-4 py-6 text-center text-[15px] text-ink/70">No student has signed up yet.</p>
      ) : (
        <div className="relative mt-6 overflow-x-auto rounded-xl border border-plum/15 bg-paper">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead className="border-b border-plum/15 font-label text-[13px] text-plum">
              <tr>
                <th className="px-4 py-3 font-normal">Student</th>
                <th className="px-4 py-3 font-normal">Code</th>
                <th className="px-4 py-3 font-normal">Passes sold</th>
                <th className="px-4 py-3 font-normal">Buyers paid</th>
                <th className="px-4 py-3 font-normal">Earned</th>
                <th className="px-4 py-3 font-normal">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-plum/10">
              {students.map((s) => (
                <tr key={s.email} className={s.passes > 0 ? "" : "text-ink/55"}>
                  <td className="px-4 py-3">
                    <span className="block font-medium">{s.name ?? "—"}</span>
                    <span className="text-[13px] text-ink/65">{s.email}</span>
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
