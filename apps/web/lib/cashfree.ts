import { createHmac, timingSafeEqual } from "node:crypto";

/*
 * Cashfree Payment Gateway, server side only. The keys are plain (not NEXT_PUBLIC_) environment variables, so Next.js
 * never puts them in a browser bundle; import this only from route handlers and server components.
 *
 *   CASHFREE_APP_ID, CASHFREE_SECRET_KEY  from the Cashfree dashboard, Developers > API Keys (TEST... keys in sandbox)
 *   CASHFREE_ENV                          "sandbox" (the default) or "production"
 */

const API_VERSION = "2025-01-01";

/** An environment variable without the spaces or quotes that pasting it into a dashboard can leave around it. */
const env = (name: string) => process.env[name]?.trim().replace(/^["']|["']$/g, "") || undefined;

export const cashfreeMode = (): "sandbox" | "production" => (env("CASHFREE_ENV")?.toLowerCase() === "production" ? "production" : "sandbox");

/** A setup problem on our side (missing or mismatched keys). Its message names no secret, so the API may show it. */
export class CashfreeConfigError extends Error {}

export interface CashfreeOrder {
  order_id: string;
  order_amount: number;
  order_currency: string;
  order_status: "ACTIVE" | "PAID" | "EXPIRED" | "TERMINATED" | "TERMINATION_REQUESTED";
  payment_session_id?: string;
  customer_details?: { customer_name?: string; customer_email?: string; customer_phone?: string };
  order_tags?: Record<string, string> | null;
  created_at?: string;
}

export interface CashfreePayment {
  payment_status: "SUCCESS" | "NOT_ATTEMPTED" | "FAILED" | "USER_DROPPED" | "VOID" | "CANCELLED" | "PENDING";
}

/** Calls the Cashfree PG API. Returns the HTTP status and the parsed body. */
export async function cashfree<T>(method: "GET" | "POST" | "PATCH", endpoint: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  const CASHFREE_APP_ID = env("CASHFREE_APP_ID");
  const CASHFREE_SECRET_KEY = env("CASHFREE_SECRET_KEY");
  if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) throw new CashfreeConfigError("CASHFREE_APP_ID / CASHFREE_SECRET_KEY are not set on the server");
  // sandbox App IDs start with TEST; mixing them up gives Cashfree's unhelpful "authentication Failed"
  if ((cashfreeMode() === "production") === CASHFREE_APP_ID.startsWith("TEST")) {
    throw new CashfreeConfigError(`CASHFREE_ENV is "${cashfreeMode()}" but CASHFREE_APP_ID is a ${CASHFREE_APP_ID.startsWith("TEST") ? "sandbox" : "production"} key`);
  }

  const base = cashfreeMode() === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
  const res = await fetch(base + endpoint, {
    method,
    headers: {
      "x-client-id": CASHFREE_APP_ID,
      "x-client-secret": CASHFREE_SECRET_KEY,
      "x-api-version": API_VERSION,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  // Cashfree answers in JSON, but a gateway error page may not be
  const text = await res.text();
  let data: T;
  try {
    data = JSON.parse(text) as T;
  } catch {
    data = { message: `Cashfree returned a non-JSON response (HTTP ${res.status})` } as T;
  }
  return { ok: res.ok, status: res.status, data };
}

/** Reads an order back from Cashfree (the only trustworthy answer to "was this paid?"). Null if it doesn't exist. */
export async function getOrder(orderId: string): Promise<CashfreeOrder | null> {
  if (!/^[A-Za-z0-9_-]{1,50}$/.test(orderId)) return null;
  const { ok, data } = await cashfree<CashfreeOrder>("GET", `/orders/${orderId}`);
  return ok ? data : null;
}

/** Whether any payment on the order is still being processed (a UPI or bank payment can take a few minutes). */
export async function hasPendingPayment(orderId: string) {
  const { ok, data } = await cashfree<CashfreePayment[]>("GET", `/orders/${orderId}/payments`);
  return ok && Array.isArray(data) && data.some((p) => p.payment_status === "PENDING");
}

/** Closes an unpaid order so it can no longer be paid. Cashfree refuses this for an order that is already paid. */
export async function terminateOrder(orderId: string) {
  const { ok } = await cashfree("PATCH", `/orders/${orderId}`, { order_status: "TERMINATED" });
  return ok;
}

/**
 * Checks a webhook's signature: base64(HMAC-SHA256(timestamp + raw body, secret key)), as Cashfree signs it. Anyone can
 * POST to the webhook URL, so nothing in a webhook is trusted until this passes.
 */
export function verifyWebhookSignature(rawBody: string, timestamp: string | null, signature: string | null) {
  const secret = process.env.CASHFREE_SECRET_KEY;
  if (!secret || !timestamp || !signature) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(timestamp + rawBody).digest("base64"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
