"use client";

import { useActionState } from "react";
import { logInAction, type LoginState } from "@/app/actions";

const field = "mt-1.5 w-full rounded-md border border-plum/25 bg-white px-3 py-2 text-[16px] outline-none focus:border-plum focus:ring-2 focus:ring-plum/20";

export default function SignIn() {
  const [state, action, pending] = useActionState<LoginState, FormData>(logInAction, null);
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md rounded-xl border border-plum/15 bg-paper p-8 shadow-[0_12px_30px_rgba(74,20,36,0.15)]">
        <p className="font-label text-[13px] tracking-[0.18em] text-plum/80">Damru &apos;26</p>
        <h1 className="mt-1 font-display text-[36px] leading-none text-plum">Finance</h1>
        <p className="mt-3 text-[16px] leading-snug">Pass sales and what each cashback referrer has earned. For the finance team only.</p>
        <form action={action} className="mt-6 space-y-4">
          <div>
            <label htmlFor="id" className="block font-label text-[14px] text-plum">
              ID
            </label>
            <input id="id" name="id" type="text" required maxLength={100} autoComplete="username" autoCapitalize="none" spellCheck={false} className={field} />
          </div>
          <div>
            <label htmlFor="password" className="block font-label text-[14px] text-plum">
              Password
            </label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className={field} />
          </div>
          {state && (
            <p role="alert" className="rounded-md border-l-4 border-[#a3262a] bg-[#a3262a]/10 px-3 py-2 text-[15px] text-[#7a1418]">
              {state.message}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-md bg-plum px-5 py-3 font-label text-[16px] text-gold shadow-[0_3px_0_var(--color-plum-dark)] transition hover:bg-[#5c1a2e] disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
