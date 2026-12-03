"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, clearFailures, endSession, loginThrottle, recordFailure, startSession } from "@/lib/auth";

export async function login(_prev: { error?: string } | undefined, form: FormData) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
  const wait = loginThrottle(ip);
  if (wait) return { error: `Too many attempts. Try again in ${Math.ceil(wait / 60)} minute(s).` };
  const password = String(form.get("password") ?? "");
  if (!checkPassword(password)) {
    recordFailure(ip);
    return { error: "That password is not right." };
  }
  clearFailures(ip);
  await startSession();
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}
