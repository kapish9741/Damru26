"use client";

import { useActionState, useState } from "react";
import { createCouponAction, type CreateState } from "@/app/actions";
import CopyButton from "@/components/CopyButton";
import { PASSES, priceWith, rupees } from "@/lib/price";

const PRESETS = [10, 20, 30, 50, 100];
const field = "w-full rounded-md border border-plum/25 bg-white px-3 py-2 text-[16px] outline-none focus:border-plum focus:ring-2 focus:ring-plum/20";

/** Make a code: any discount (presets or typed), an optional cap on how many people can use it, and a note on what it's for. */
export default function CreateCouponForm() {
  const [state, action, pending] = useActionState<CreateState, FormData>(createCouponAction, null);
  const [discount, setDiscount] = useState("20");
  const pct = Number(discount);
  const valid = Number.isInteger(pct) && pct >= 1 && pct <= 100;

  return (
    <section className="rounded-xl border border-plum/15 bg-paper p-5 shadow-[0_8px_24px_rgba(74,20,36,0.08)] sm:p-7">
      <h2 className="font-display text-[28px] leading-none text-plum">Make a coupon</h2>
      <form action={action} className="mt-5 grid gap-5 md:grid-cols-[1.3fr_1fr_1.3fr_auto] md:items-end">
        <div>
          <label htmlFor="discount" className="block font-label text-[14px] text-plum">
            Discount (%)
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Common discounts">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDiscount(String(p))}
                aria-pressed={pct === p}
                className="rounded-md border border-plum/25 px-2.5 py-1 text-[14px] transition hover:bg-plum/10 aria-pressed:border-plum aria-pressed:bg-plum aria-pressed:text-gold"
              >
                {p}%
              </button>
            ))}
          </div>
          <input
            id="discount"
            name="discount"
            type="number"
            inputMode="numeric"
            min={1}
            max={100}
            step={1}
            required
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className={`${field} mt-2`}
          />
        </div>
        <div>
          <label htmlFor="maxUses" className="block font-label text-[14px] text-plum">
            Max people
          </label>
          <input id="maxUses" name="maxUses" type="number" inputMode="numeric" min={1} step={1} placeholder="No cap" className={`${field} mt-1.5`} />
        </div>
        <div>
          <label htmlFor="label" className="block font-label text-[14px] text-plum">
            What it&apos;s for <span className="font-sans text-[13px] text-ink/60">(optional)</span>
          </label>
          <input id="label" name="label" type="text" maxLength={80} placeholder="e.g. Instagram giveaway" className={`${field} mt-1.5`} />
        </div>
        <button
          type="submit"
          disabled={pending || !valid}
          className="h-[42px] rounded-md bg-plum px-5 font-label text-[16px] text-gold shadow-[0_3px_0_var(--color-plum-dark)] transition hover:bg-[#5c1a2e] disabled:opacity-50"
        >
          {pending ? "Making…" : "Make code"}
        </button>
      </form>
      <p className="mt-3 text-[14px] text-ink/70" aria-live="polite">
        {valid
          ? pct === 100
            ? "A free General Pass, any day (no payment)."
            : `Works on every pass: ${PASSES.map((p) => `${p.name} ${rupees(priceWith(pct, p.price))} instead of ${rupees(p.price)}`).join(" · ")}.`
          : "Enter a whole number from 1 to 100."}
      </p>

      {state && (
        <div
          role={state.ok ? "status" : "alert"}
          className={`mt-4 rounded-lg border px-4 py-3 ${state.ok ? "border-[#1f6b34]/30 bg-[#1f6b34]/8" : "border-[#a3262a]/30 bg-[#a3262a]/10 text-[#7a1418]"}`}
        >
          {state.ok ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[15px]">New code:</span>
              <code className="rounded bg-white px-2.5 py-1 font-mono text-[18px] font-bold tracking-[0.1em]">{state.code}</code>
              <CopyButton text={state.code} />
              <span className="text-[14px] text-ink/70">
                {state.discountPct}% off · {state.maxUses === null ? "no cap" : `up to ${state.maxUses} ${state.maxUses === 1 ? "person" : "people"}`}
              </span>
            </div>
          ) : (
            state.message
          )}
        </div>
      )}
    </section>
  );
}
