import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Access to /admin pages. Two roles, each with its own password set only in Vercel:
//   ADMIN_PASSWORD  - the owner/manager: website chats and payment links.
//   STAFF_PASSWORD  - reservations staff: payment links only (no access to chats).
// After login the browser gets a signed, HTTP-only cookie that lasts 12 hours and only applies to /admin.

export type Role = "admin" | "staff";

const COOKIE = "ikad_admin";
const SESSION_HOURS = 12;

const passwordFor = (role: Role) => (role === "admin" ? process.env.ADMIN_PASSWORD : process.env.STAFF_PASSWORD) ?? "";
const roleConfigured = (role: Role) => passwordFor(role).length >= 10;

export const adminConfigured = () => roleConfigured("admin");
export const anyLoginConfigured = () => roleConfigured("admin") || roleConfigured("staff");

// The signing key changes if either password changes, which signs everyone out.
const sign = (value: string) =>
  createHmac("sha256", `${process.env.ADMIN_PASSWORD}:${process.env.STAFF_PASSWORD ?? ""}:ikad-admin-session`).update(value).digest("hex");

const safeEqual = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

/** Returns the role whose password this is, or null. */
export function roleForPassword(candidate: string): Role | null {
  for (const role of ["admin", "staff"] as Role[]) {
    // Compare HMACs so the comparison is constant-time whatever the input length.
    if (roleConfigured(role) && safeEqual(sign(`pw:${candidate}`), sign(`pw:${passwordFor(role)}`))) return role;
  }
  return null;
}

export async function startSession(role: Role) {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = `${role}.${expires}`;
  const store = await cookies();
  store.set(COOKIE, `${payload}.${sign(payload)}`, {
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

export async function currentRole(): Promise<Role | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return null;
  const [role, expires, signature] = value.split(".");
  if ((role !== "admin" && role !== "staff") || !roleConfigured(role)) return null;
  if (!expires || !signature || Number(expires) < Date.now()) return null;
  return safeEqual(signature, sign(`${role}.${expires}`)) ? role : null;
}

export const isAdmin = async () => (await currentRole()) === "admin";
