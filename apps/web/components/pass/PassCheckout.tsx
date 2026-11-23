"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { formatRupees, NON_REFUNDABLE, type PassId } from "@/lib/pass";
import { INK, PAPER_BG } from "./PassShell";

/*
 * The buyer's details and the Pay button. The server creates the order (at its own price) and hands back a payment
 * session; Cashfree's checkout then opens in this tab and returns the buyer to /general-pass/status when they're done.
 * A coupon code is checked by the server, which shows the discounted price here; the order route checks it again and
 * charges its own price, so nothing on this page decides what is paid. A coupon's price is for the pass it was applied
 * to: after switching passes it reads as not applied, and is checked again (for the new pass) before paying.
 */

interface CashfreeSDK {
  checkout(options: { paymentSessionId: string; redirectTarget: "_self" }): Promise<{ error?: { message?: string } }>;
}
declare global {
  interface Window {
    Cashfree?: (options: { mode: "sandbox" | "production" }) => CashfreeSDK;
  }
}

/** Loads Cashfree's checkout script once, on the first Pay click, so the page itself never waits on it. */
let sdk: Promise<NonNullable<Window["Cashfree"]>> | null = null;
function loadCashfree() {
  sdk ??= new Promise((resolve, reject) => {
    if (window.Cashfree) return resolve(window.Cashfree);
    const s = document.createElement("script");
    s.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    s.onload = () => (window.Cashfree ? resolve(window.Cashfree) : reject(new Error("Cashfree didn't load")));
    s.onerror = () => {
      sdk = null;
      reject(new Error("Cashfree didn't load"));
    };
    document.head.appendChild(s);
  });
  return sdk;
}

const FIELDS = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", inputMode: undefined, placeholder: "As on your ID" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email", placeholder: "For your payment receipt" },
  { name: "phone", label: "Mobile number", type: "tel", autoComplete: "tel-national", inputMode: "numeric", placeholder: "10 digits" },
] as const;

interface AppliedCoupon {
  pass: PassId;
  code: string;
  discountPct: number;
  amount: number;
}

export default function PassCheckout({ mode, pass, price }: { mode: "sandbox" | "production"; pass: PassId; price: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [applied, setCoupon] = useState<AppliedCoupon | null>(null);
  const coupon = applied?.pass === pass ? applied : null;
  const [couponError, setCouponError] = useState("");
  const [checking, setChecking] = useState(false);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setChecking(true);
    setCouponError("");
    try {
      const email = formRef.current ? new FormData(formRef.current).get("email") : null;
      const res = await fetch("/api/pass/coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, email, pass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Couldn't check the coupon. Please try again.");
      setCoupon(data);
      setCouponInput(data.code);
      trackEvent("pass_coupon_applied", { pass });
    } catch (err) {
      setCoupon(null);
      setCouponError(err instanceof Error ? err.message : "Couldn't check the coupon. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // a typed but unapplied code is applied first, so the buyer sees the price before paying it; a code that was
    // turned down has to be removed (or changed) before paying, rather than paying full price by surprise
    if (couponInput.trim() && !coupon) {
      if (!couponError) return applyCoupon();
      setError("This coupon can't be used. Remove the code to pay the full price, or try another code.");
      return;
    }
    setBusy(true);
    setError("");
    trackEvent("pass_checkout_start", { pass });
    try {
      const form = new FormData(e.currentTarget);
      const [res, Cashfree] = await Promise.all([
        fetch("/api/pass/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pass, name: form.get("name"), email: form.get("email"), phone: form.get("phone"), coupon: coupon?.code }),
        }),
        loadCashfree(),
      ]);
      const order = await res.json();
      if (!res.ok) throw new Error(order.message || "Couldn't start the payment. Please try again.");
      if (order.free) {
        window.location.href = `/general-pass/status?order_id=${encodeURIComponent(order.orderId)}`;
        return;
      }

      const result = await Cashfree({ mode: order.mode }).checkout({ paymentSessionId: order.paymentSessionId, redirectTarget: "_self" });
      if (result?.error) throw new Error(result.error.message || "The payment couldn't be opened. Please try again.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="p-6 shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:p-8 lg:rotate-[0.8deg]" style={{ background: PAPER_BG, color: INK }}>
      <h2 className="font-rakkas text-[26px] leading-none">Your details</h2>
      {mode === "sandbox" && (
        <p className="mt-3 inline-block bg-[#4a1424]/10 px-2 py-0.5 font-yatra text-[12px] tracking-wide">Test mode: no real money is charged</p>
      )}
      <div className="mt-5 space-y-4 border-t border-[#4a1424]/30 pt-5">
        {FIELDS.map((f) => (
          <label key={f.name} className="block">
            <span className="font-yatra text-[14px]">{f.label}</span>
            <input
              name={f.name}
              type={f.type}
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              placeholder={f.placeholder}
              required
              maxLength={f.name === "phone" ? 14 : 120}
              disabled={busy}
              className="mt-1 block w-full border border-[#4a1424]/45 bg-[#fff8e6]/70 px-3 py-2.5 font-serif text-[16px] text-[#4a1424] placeholder:text-[#4a1424]/45 focus:border-[#4a1424] focus:outline-none focus:ring-2 focus:ring-[#c9822f]/50 disabled:opacity-60"
            />
          </label>
        ))}
      </div>

      <div className="mt-5 border-t border-dashed border-[#4a1424]/40 pt-5">
        <label htmlFor="coupon" className="font-yatra text-[14px]">
          Coupon code <span className="font-serif text-[13px] italic">(optional)</span>
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="coupon"
            value={couponInput}
            onChange={(e) => {
              setCouponInput(e.target.value);
              setCoupon(null);
              setCouponError("");
              setError("");
            }}
            placeholder="DAMRU-XXXXXXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={20}
            disabled={busy}
            className="block w-full min-w-0 border border-[#4a1424]/45 bg-[#fff8e6]/70 px-3 py-2.5 font-mono text-[16px] uppercase tracking-[0.08em] text-[#4a1424] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#4a1424]/45 focus:border-[#4a1424] focus:outline-none focus:ring-2 focus:ring-[#c9822f]/50 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={applyCoupon}
            disabled={busy || checking || !couponInput.trim() || coupon !== null}
            className="shrink-0 border border-[#4a1424] px-4 font-yatra text-[15px] transition hover:bg-[#4a1424]/10 disabled:opacity-50"
          >
            {checking ? "Checking…" : coupon ? "Applied" : "Apply"}
          </button>
        </div>
        {coupon && (
          <p className="mt-2 text-[15px] text-[#1f6b34]">
            {coupon.amount === 0 ? "Free pass coupon applied." : `${coupon.discountPct}% off applied: you pay ${formatRupees(coupon.amount)} instead of ${price}.`}
          </p>
        )}
        {couponError && (
          <p role="alert" className="mt-2 text-[15px] text-[#7a1418]">
            {couponError}{" "}
            <button
              type="button"
              onClick={() => {
                setCouponInput("");
                setCouponError("");
                setError("");
              }}
              className="font-semibold underline underline-offset-2 hover:text-[#4a1424]"
            >
              Remove code
            </button>
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-4 border-l-4 border-[#a3262a] bg-[#a3262a]/10 px-3 py-2 text-[15px] text-[#7a1418]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-6 w-full bg-[#4a1424] px-5 py-3.5 font-yatra text-[17px] text-[#ffe6a8] shadow-[0_4px_0_#2a0812] transition hover:bg-[#5c1a2e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c9822f] active:translate-y-[2px] active:shadow-[0_2px_0_#2a0812] disabled:cursor-wait disabled:opacity-70"
      >
        {busy
          ? coupon?.amount === 0
            ? "Booking your pass…"
            : "Opening payment…"
          : coupon?.amount === 0
            ? "Get my free pass"
            : `Pay ${coupon ? formatRupees(coupon.amount) : price}`}
      </button>
      <p className="mt-3 text-center text-[13px] italic" style={{ color: `${INK}cc` }}>
        Payments are handled securely by Cashfree. UPI, cards and net banking accepted.
      </p>
      <p className="mt-2 text-center text-[13px]" style={{ color: `${INK}cc` }}>
        By paying, you agree to our{" "}
        <a href="/terms" className="underline underline-offset-2 hover:text-[#4a1424]">
          Terms and Conditions
        </a>
        ,{" "}
        <a href="/refund-policy" className="underline underline-offset-2 hover:text-[#4a1424]">
          Refunds and Cancellations Policy
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline underline-offset-2 hover:text-[#4a1424]">
          Privacy Policy
        </a>
        .
      </p>
      <p className="mt-2 text-center font-yatra text-[14px]">{NON_REFUNDABLE}</p>
    </form>
  );
}
