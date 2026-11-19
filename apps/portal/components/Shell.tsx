import Link from "next/link";
import { signOutAction } from "@/app/actions";
import type { Admin } from "@/lib/session";

const TABS = [
  { href: "/", label: "Coupons" },
  { href: "/purchases", label: "Purchases" },
] as const;

/** The signed-in frame: the fest's name, the two tabs and who is signed in. */
export default function Shell({ admin, active, children }: { admin: Admin; active: (typeof TABS)[number]["href"]; children: React.ReactNode }) {
  return (
    <>
      <header className="bg-plum text-gold">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
          <p className="font-display text-[26px] leading-none">
            Damru &apos;26 <span className="font-label text-[14px] tracking-[0.14em] text-gold/75">Core Team</span>
          </p>
          <nav className="flex gap-1" aria-label="Portal">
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
          <form action={signOutAction} className="ml-auto flex items-center gap-3 text-[14px]">
            <span className="hidden text-gold/75 sm:inline">{admin.name}</span>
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
