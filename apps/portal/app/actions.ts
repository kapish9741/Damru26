"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createCoupon, setCouponActive } from "@/lib/data";
import { currentAdmin, logIn, SESSION_COOKIE, SESSION_HOURS } from "@/lib/session";

/*
 * The portal's actions. Each is a public POST endpoint, so each checks the signed-in admin itself and validates every
 * field on the server; nothing from the form is trusted. (Next.js also refuses an action posted from another origin.)
 */

export type LoginState = { message: string } | null;

export async function logInAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const id = String(form.get("id") ?? "").trim().slice(0, 100);
  const password = String(form.get("password") ?? "");
  if (!id || !password || password.length > 200) return { message: "That ID or password isn't right." };

  let result;
  try {
    result = await logIn(id, password);
  } catch (err) {
    console.error("[portal/login]", err);
    return { message: "Couldn't sign in. Please try again." };
  }
  if (!result.ok) return { message: result.message };
  (await cookies()).set(SESSION_COOKIE, result.session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3_600,
  });
  redirect("/");
}

export type CreateState = { ok: true; code: string; discountPct: number; maxUses: number | null } | { ok: false; message: string } | null;

export async function createCouponAction(_prev: CreateState, form: FormData): Promise<CreateState> {
  const admin = await currentAdmin();
  if (!admin) return { ok: false, message: "Your session has ended. Please sign in again." };

  const discountPct = Number(form.get("discount"));
  if (!Number.isInteger(discountPct) || discountPct < 1 || discountPct > 100) return { ok: false, message: "The discount must be a whole number from 1 to 100." };

  const rawCap = String(form.get("maxUses") ?? "").trim();
  const maxUses = rawCap === "" ? null : Number(rawCap);
  if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 100_000)) {
    return { ok: false, message: "The cap must be a whole number of people (1 or more), or left empty for no cap." };
  }

  const label = String(form.get("label") ?? "").trim().slice(0, 80) || null;

  try {
    const code = await createCoupon({ discountPct, maxUses, label, createdBy: admin.name });
    revalidatePath("/");
    return { ok: true, code, discountPct, maxUses };
  } catch (err) {
    console.error("[portal/createCoupon]", err);
    return { ok: false, message: "Couldn't make the code. Please try again." };
  }
}

export async function toggleCouponAction(form: FormData) {
  if (!(await currentAdmin())) redirect("/");
  const code = String(form.get("code") ?? "");
  if (!/^DAMRU-[A-Z0-9]{8}$/.test(code)) return;
  await setCouponActive(code, form.get("active") === "true");
  revalidatePath("/");
}

export async function signOutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
