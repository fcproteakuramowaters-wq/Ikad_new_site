import Link from "next/link";
import { anyLoginConfigured, currentRole } from "@/lib/admin-auth";
import { listChats, loadChat, RETENTION_DAYS, storageConfigured, type ChatRecord } from "@/lib/assistant/store";
import LoginForm from "../LoginForm";
import { logout } from "../actions";

const MAX_SHOWN = 200;

const firstUserText = (chat: ChatRecord | null) => {
  const msg = chat?.messages.find((m) => m.role === "user");
  const text = msg?.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") ?? "";
  return text.length > 90 ? `${text.slice(0, 90)}…` : text;
};

const lagosTime = (iso: string | Date) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });

export default async function AdminChatsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const role = await currentRole();
  if (role !== "admin")
    return (
      <LoginForm
        error={error}
        configured={anyLoginConfigured()}
        next="/admin/chats"
        notice={role === "staff" ? "Website chats are for the manager only. Sign in with the manager password." : undefined}
      />
    );

  const summaries = storageConfigured() ? (await listChats()).slice(0, MAX_SHOWN) : [];
  const chats = await Promise.all(summaries.map(async (s) => ({ summary: s, chat: await loadChat(s.id) })));

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
            Website chats
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Conversations with the website assistant. Kept for {RETENTION_DAYS} days, then deleted automatically. Only you can see
            this page.
          </p>
        </div>
        <form action={logout}>
          <button className="rounded-full border border-navy/30 px-4 py-2 text-sm font-medium text-navy hover:bg-white">Sign out</button>
        </form>
      </div>

      {!storageConfigured() && (
        <p className="mt-8 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          Chat storage is not connected yet. Create a private Blob store in Vercel (Storage → Create → Blob, access: Private) and
          connect it to this project, then redeploy.
        </p>
      )}

      {storageConfigured() && chats.length === 0 && (
        <p className="mt-8 rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">No chats yet.</p>
      )}

      {chats.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-xl bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-navy text-white">
              <tr>
                <th className="px-4 py-3 font-medium">Last message</th>
                <th className="px-4 py-3 font-medium">First question</th>
                <th className="px-4 py-3 font-medium">Messages</th>
                <th className="px-4 py-3 font-medium">Booking</th>
              </tr>
            </thead>
            <tbody>
              {chats.map(({ summary, chat }) => (
                <tr key={summary.id} className="border-t border-gray-100 hover:bg-cream">
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    <Link href={`/admin/chats/${summary.id}`} className="font-medium text-navy underline">
                      {lagosTime(chat?.updatedAt ?? summary.uploadedAt)}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-800">{firstUserText(chat) || <span className="text-gray-400">(no text)</span>}</td>
                  <td className="px-4 py-3 text-gray-600">{chat?.messages.length ?? "?"}</td>
                  <td className="px-4 py-3">
                    {chat?.bookingRequested ? (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">Requested</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
