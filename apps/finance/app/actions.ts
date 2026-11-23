"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logIn, SESSION_COOKIE, SESSION_HOURS } from "@/lib/session";

/*
 * The portal's one action: signing in with the ID and password. It is a public POST endpoint, so it validates every
 * field on the server. (Next.js also refuses an action posted from another origin.)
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
    console.error("[finance/login]", err);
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
