import Link from "next/link";
import type { FinanceUser } from "@/lib/session";

const TABS = [
  { href: "/", label: "Student referrals" },
  { href: "/purchases", label: "Purchases" },
] as const;

/** The signed-in frame: the fest's name, the two tabs and who is signed in. */
export default function Shell({ user, active, children }: { user: FinanceUser; active: (typeof TABS)[number]["href"]; children: React.ReactNode }) {
  return (
    <>
      <header className="bg-plum text-gold">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
          <p className="font-display text-[26px] leading-none">
            Damru &apos;26 <span className="font-label text-[14px] tracking-[0.14em] text-gold/75">Finance</span>
          </p>
          <nav className="flex gap-1" aria-label="Finance portal">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.href === active ? "page" : undefined}
                className="rounded-md px-3 py-1.5 font-label text-[15px] text-gold/80 transition hover:bg-white/10 hover:text-gold aria-[current=page]:bg-gold aria-[current=page]:text-plum"
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <form action="/api/auth/logout" method="post" className="ml-auto flex items-center gap-3 text-[14px]">
            <span className="hidden max-w-[260px] truncate text-gold/75 sm:inline">{user.name ?? user.email}</span>
            <button type="submit" className="rounded-md border border-gold/40 px-3 py-1.5 transition hover:bg-white/10">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </>
  );
}
