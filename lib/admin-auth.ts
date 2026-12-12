import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Admin access for /admin pages. The password lives only in the ADMIN_PASSWORD environment variable on Vercel.
// After login the browser gets a signed, HTTP-only cookie that lasts 12 hours and only applies to /admin.

const COOKIE = "ikad_admin";
const SESSION_HOURS = 12;

export const adminConfigured = () => (process.env.ADMIN_PASSWORD ?? "").length >= 10;

const sign = (value: string) =>
  createHmac("sha256", `${process.env.ADMIN_PASSWORD}:ikad-admin-session`).update(value).digest("hex");

const safeEqual = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

export function passwordMatches(candidate: string) {
  if (!adminConfigured()) return false;
  // Compare HMACs so the comparison is constant-time whatever the input length.
  return safeEqual(sign(`pw:${candidate}`), sign(`pw:${process.env.ADMIN_PASSWORD}`));
}

export async function startAdminSession() {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const value = `${expires}.${sign(String(expires))}`;
  const store = await cookies();
  store.set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    expires: new Date(expires),
  });
}

export async function endAdminSession() {
  const store = await cookies();
  store.delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [expires, signature] = value.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires));
}
