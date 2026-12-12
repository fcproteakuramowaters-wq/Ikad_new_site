import Link from "next/link";
import { anyLoginConfigured, currentRole } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";
import { logout } from "./actions";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const role = await currentRole();
  if (!role) return <LoginForm error={error} configured={anyLoginConfigured()} next="/admin" />;

  const sections = [
    { href: "/admin/payments", title: "Payment links", text: "Send a guest a Paystack link after confirming their room, and see what has been paid." },
    ...(role === "admin"
      ? [{ href: "/admin/chats", title: "Website chats", text: "Read conversations with the website assistant." }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
          Ikad staff area
        </h1>
        <form action={logout}>
          <button className="rounded-full border border-navy/30 px-4 py-2 text-sm font-medium text-navy hover:bg-white">Sign out</button>
        </form>
      </div>
      <p className="mt-1 text-sm text-gray-600">Signed in as {role === "admin" ? "manager" : "reservations staff"}.</p>
      <div className="mt-8 grid gap-4">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="rounded-xl bg-white p-6 shadow-sm hover:shadow-md">
            <h2 className="text-lg font-semibold text-navy">{s.title}</h2>
            <p className="mt-1 text-sm text-gray-600">{s.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
