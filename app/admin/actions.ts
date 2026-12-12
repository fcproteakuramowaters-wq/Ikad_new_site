"use server";

import { redirect } from "next/navigation";
import { endAdminSession, passwordMatches, startAdminSession } from "@/lib/admin-auth";

const failures = new Map<string, number[]>();

export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const key = "admin"; // one shared counter: only one admin
  const now = Date.now();
  const recent = (failures.get(key) ?? []).filter((t) => now - t < 15 * 60 * 1000);

  if (recent.length >= 10) {
    redirect("/admin/chats?error=locked");
  }

  if (!passwordMatches(password)) {
    recent.push(now);
    failures.set(key, recent);
    await new Promise((r) => setTimeout(r, 1000)); // slow down guessing
    redirect("/admin/chats?error=wrong");
  }

  failures.delete(key);
  await startAdminSession();
  redirect("/admin/chats");
}

export async function logout() {
  await endAdminSession();
  redirect("/admin/chats");
}
