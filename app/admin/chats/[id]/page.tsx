import Link from "next/link";
import { notFound } from "next/navigation";
import { anyLoginConfigured, currentRole } from "@/lib/admin-auth";
import { loadChat } from "@/lib/assistant/store";
import LoginForm from "../../LoginForm";

const lagosTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });

export default async function AdminChatPage({ params }: { params: Promise<{ id: string }> }) {
  if ((await currentRole()) !== "admin") return <LoginForm configured={anyLoginConfigured()} next="/admin/chats" />;

  const { id } = await params;
  const chat = await loadChat(id);
  if (!chat) notFound();

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <Link href="/admin/chats" className="text-sm text-navy underline">
        ← All chats
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
        Chat from {lagosTime(chat.startedAt)}
      </h1>
      <p className="mt-1 text-sm text-gray-600">
        Last message {lagosTime(chat.updatedAt)}
        {chat.page ? ` · started on ${chat.page}` : ""}
        {chat.bookingRequested ? " · booking request sent" : ""}
      </p>

      <div className="mt-6 space-y-3 rounded-xl bg-white p-5 shadow-sm">
        {chat.messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm ${
                message.role === "user" ? "bg-navy text-white" : "bg-cream text-gray-800"
              }`}
            >
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide opacity-60">
                {message.role === "user" ? "Guest" : "Assistant"}
              </p>
              {message.parts.map((part, i) => {
                if (part.type === "text") return <span key={i}>{part.text}</span>;
                if (part.type === "tool-submitBookingRequest" && "input" in part) {
                  return (
                    <pre key={i} className="mt-2 overflow-x-auto rounded bg-white/70 p-2 text-xs text-gray-700">
                      Booking request: {JSON.stringify(part.input, null, 2)}
                      {"output" in part && part.output ? `\nResult: ${JSON.stringify(part.output)}` : ""}
                    </pre>
                  );
                }
                return null;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
