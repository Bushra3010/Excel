import "server-only";
import crypto from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Single-admin auth. The password lives in ADMIN_PASSWORD (.env.local) and the
 * session is an HMAC-signed, httpOnly cookie. Changing the password or
 * ADMIN_SECRET signs every session out.
 */

export const SESSION_COOKIE = "ea_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function key() {
  const secret = process.env.ADMIN_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) throw new Error("ADMIN_PASSWORD and ADMIN_SECRET must be set in .env.local");
  return crypto.createHash("sha256").update(`${secret}:${password}`).digest();
}

const sign = (payload: string) => crypto.createHmac("sha256", key()).update(payload).digest("base64url");

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyToken(token: string | undefined) {
  if (!token) return false;
  const [v, exp, sig] = token.split(".");
  if (v !== "v1" || !exp || !sig) return false;
  if (!safeEqual(sign(`${v}.${exp}`), sig)) return false;
  return Number(exp) > Date.now() / 1000;
}

export function checkPassword(input: string) {
  const password = process.env.ADMIN_PASSWORD;
  return !!password && safeEqual(input, password);
}

export async function startSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `v1.${exp}`;
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function isAdmin() {
  await io(); // the expiry check reads the clock, so it must run per request
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

/* Simple in-memory throttle for login attempts (per IP). */
const attempts = new Map<string, { count: number; until: number }>();
export function loginThrottle(ip: string) {
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.until > now && a.count >= 5) return Math.ceil((a.until - now) / 1000);
  return 0;
}
export function recordFailure(ip: string) {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || a.until < now) attempts.set(ip, { count: 1, until: now + 15 * 60_000 });
  else a.count++;
}
export function clearFailures(ip: string) {
  attempts.delete(ip);
}
