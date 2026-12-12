"use server";

import { redirect } from "next/navigation";
import { endAdminSession, roleForPassword, startSession } from "@/lib/admin-auth";

const failures = new Map<string, number[]>();

const safeNext = (value: FormDataEntryValue | null) => {
  const next = String(value ?? "");
  return /^\/admin(\/[A-Za-z0-9/_-]*)?$/.test(next) ? next : "/admin";
};

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));
  const key = "login"; // one shared counter for all /admin logins
  const now = Date.now();
  const recent = (failures.get(key) ?? []).filter((t) => now - t < 15 * 60 * 1000);

  if (recent.length >= 10) redirect(`${next}?error=locked`);

  const role = roleForPassword(password);
  if (!role) {
    recent.push(now);
    failures.set(key, recent);
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    redirect(`${next}?error=wrong`);
  }

  failures.delete(key);
  await startSession(role);
  redirect(next);
}

export async function logout() {
  await endAdminSession();
  redirect("/admin");
}
