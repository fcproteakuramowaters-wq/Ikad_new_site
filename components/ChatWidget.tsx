"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { HOTELS } from "@/lib/hotels";
import { currentBookBarState, serverBookBarState, subscribeBookBar } from "@/components/StickyBookBar";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const QUICK_QUESTIONS = ["Room rates", "Book a room", "Directions", "Jobs at Ikad"];

const GREETING: UIMessage = {
  id: "greeting",
  role: "assistant",
  parts: [
    {
      type: "text",
      text: "Hello! Welcome to Ikad Hotels. I can help with room rates, booking, directions and jobs at our Victoria Island and Yaba hotels. How can I help? (You fit talk Pidgin too.) To talk to a person, tap WhatsApp above.",
    },
  ],
};

function newChatId() {
  try {
    return crypto.randomUUID().replace(/-/g, "");
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  }
}

/** Keeps one conversation per browser tab, so moving between pages doesn't start a new chat. */
function useSessionChat() {
  const [session] = useState(() => {
    const fresh = { id: newChatId(), startedAt: new Date().toISOString() };
    if (typeof window === "undefined") return fresh;
    try {
      const saved = window.sessionStorage.getItem("ikad-chat");
      if (saved) return JSON.parse(saved) as typeof fresh;
      window.sessionStorage.setItem("ikad-chat", JSON.stringify(fresh));
    } catch {
      // Storage can be blocked; the chat still works for this page.
    }
    return fresh;
  });
  return session;
}

/** Renders plain text with clickable links, phone numbers and **bold**. */
function RichText({ text }: { text: string }) {
  const pattern = /(https?:\/\/[^\s)]+|\*\*[^*]+\*\*|\+234[\d ]{10,14}\d)/g;
  const pieces: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const [token] = match;
    const index = match.index ?? 0;
    if (index > last) pieces.push(text.slice(last, index));
    if (token.startsWith("**")) {
      pieces.push(<strong key={index}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("+234")) {
      const digits = token.replace(/\D/g, "");
      pieces.push(
        <a key={index} href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="font-medium underline">
          {token}
        </a>
      );
    } else {
      const url = token.replace(/[.,]+$/, "");
      pieces.push(
        <Fragment key={index}>
          <a href={url} target={url.includes("ikadhotels.com") ? "_self" : "_blank"} rel="noopener noreferrer" className="font-medium underline">
            {url.replace(/^https?:\/\//, "")}
          </a>
          {token.slice(url.length)}
        </Fragment>
      );
    }
    last = index + token.length;
  }
  if (last < text.length) pieces.push(text.slice(last));
  return <>{pieces}</>;
}

export default function ChatWidget() {
  const pathname = usePathname();
  const session = useSessionChat();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const bookBar = useSyncExternalStore(subscribeBookBar, currentBookBarState, serverBookBarState);
  const endRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({ page: window.location.pathname, startedAt: session.startedAt }),
      }),
    [session.startedAt]
  );

  const { messages, sendMessage, status, error } = useChat({ id: session.id, transport });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open, status]);

  if (pathname?.startsWith("/admin")) return null;

  // On phones the hotel pages show a sticky "Check availability" bar once the guest scrolls past the booking box;
  // while it is showing, the chat button sits above it.
  const raised = bookBar.barShown;
  const hideOnPhone = bookBar.bookBoxShown && !open;

  // WhatsApp lives inside the chat window, so guests can reach a person even if the assistant is unavailable.
  // On a hotel's pages it goes straight to that branch; elsewhere the guest picks the branch.
  const whatsappTargets = pathname?.startsWith("/yaba")
    ? [HOTELS.yaba]
    : pathname?.startsWith("/victoria-island")
      ? [HOTELS["victoria-island"]]
      : [HOTELS["victoria-island"], HOTELS.yaba];

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput("");
  };

  const shown = [GREETING, ...messages];

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Chat with Ikad Hotels"
          className={`fixed inset-x-3 ${raised ? "bottom-40 md:bottom-24" : "bottom-24"} z-[60] flex max-h-[70vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/10 sm:inset-x-auto sm:right-6 sm:w-[380px]`}
        >
          <header className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div>
              <p className="font-semibold">Ikad Assistant</p>
              <p className="text-xs text-white/70">Victoria Island & Yaba, Lagos</p>
            </div>
            <div className="flex items-center gap-2">
              {whatsappTargets.map((hotel) => (
                <a
                  key={hotel.key}
                  href={hotel.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat with ${hotel.shortName} reservations on WhatsApp`}
                  className="flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35M12.05 21.8h-.01a9.8 9.8 0 0 1-5-1.37l-.36-.21-3.72.98 1-3.63-.24-.37a9.8 9.8 0 0 1-1.5-5.22C2.22 6.55 6.63 2.14 12.06 2.14a9.77 9.77 0 0 1 6.95 2.88 9.77 9.77 0 0 1 2.88 6.95c0 5.42-4.42 9.83-9.84 9.83M20.4 3.6A11.7 11.7 0 0 0 12.05 0C5.5 0 .17 5.33.17 11.88c0 2.1.55 4.14 1.59 5.94L.07 24l6.33-1.66a11.85 11.85 0 0 0 5.65 1.44h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.24-6.16-3.48-8.4" />
                  </svg>
                  {whatsappTargets.length > 1 ? hotel.shortName === "Victoria Island" ? "VI" : hotel.shortName : "WhatsApp"}
                </a>
              ))}
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded p-1 hover:bg-white/10">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-cream px-4 py-4" aria-live="polite">
            {shown.map((message) => (
              <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    message.role === "user" ? "rounded-br-sm bg-navy text-white" : "rounded-bl-sm bg-white text-gray-800 shadow-sm"
                  }`}
                >
                  {message.parts.map((part, i) => {
                    if (part.type === "text") return <RichText key={i} text={part.text} />;
                    if (part.type === "tool-submitBookingRequest") {
                      const done = part.state === "output-available";
                      const ok = done && (part.output as { ok?: boolean })?.ok;
                      return (
                        <span key={i} className="my-1 block rounded-lg bg-cream px-2 py-1 text-xs text-gray-600">
                          {!done ? "Sending your booking request…" : ok ? "✓ Booking request sent to reservations" : "Booking request not sent"}
                        </span>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}

            {status === "submitted" && (
              <div className="flex justify-start">
                <span className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2 text-sm text-gray-500 shadow-sm">Typing…</span>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                Sorry, I couldn&apos;t reply just now. Please try again, or WhatsApp us: VI +234 916 373 8458, Yaba +234 814 731 8331.
              </p>
            )}

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="rounded-full border border-navy/20 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:border-navy"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="border-t border-gray-100 bg-white p-3"
          >
            <div className="flex gap-2">
              <label htmlFor="chat-input" className="sr-only">
                Type your message
              </label>
              <input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={1000}
                placeholder="Type your message…"
                autoComplete="off"
                className="min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:border-navy focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="rounded-full bg-navy px-4 text-sm font-semibold text-white disabled:opacity-40"
              >
                Send
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-gray-400">
              Chats are kept for 90 days to check our answers (<a href="/privacy" className="underline">privacy</a>). AI answers may contain mistakes; reservations confirm all bookings.
            </p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Chat with us"}
        className={`fixed ${raised ? "bottom-24 md:bottom-6" : "bottom-6"} ${hideOnPhone ? "max-md:hidden" : ""} right-5 z-[60] flex h-14 items-center gap-2 rounded-full bg-navy px-5 font-semibold text-white shadow-lg transition-colors hover:bg-gold hover:text-navy sm:right-6`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />}
        </svg>
        <span className="hidden sm:inline">{open ? "Close" : "Chat with us"}</span>
      </button>
    </>
  );
}
