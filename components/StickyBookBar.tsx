"use client";

import { useEffect, useState } from "react";

export type BookBarState = { barShown: boolean; bookBoxShown: boolean };

// A tiny shared store, read by the chat button with useSyncExternalStore.
const HIDDEN: BookBarState = { barShown: false, bookBoxShown: false };
let latest: BookBarState = HIDDEN;
const listeners = new Set<() => void>();
export const currentBookBarState = () => latest;
export const serverBookBarState = () => HIDDEN;
export const subscribeBookBar = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const announce = (detail: BookBarState) => {
  if (detail.barShown === latest.barShown && detail.bookBoxShown === latest.bookBoxShown) return;
  latest = detail;
  listeners.forEach((listener) => listener());
};

// Phone-only "From ₦… / Check availability" bar on the hotel pages. It appears once the guest has scrolled
// past the booking box at the top (#book), so it never covers that box. It tells the chat button when the bar
// shows (so the chat button sits above it) and when the booking box is on screen (so on phones the chat
// button steps aside instead of covering the box's own "Check availability" button).
export default function StickyBookBar({ fromPrice }: { fromPrice: string }) {
  const [visible, setVisible] = useState(false);
  const [boxShown, setBoxShown] = useState(true);

  useEffect(() => {
    const target = document.getElementById("book");
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      setVisible(passed);
      setBoxShown(entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    announce({ barShown: visible, bookBoxShown: boxShown });
  }, [visible, boxShown]);

  useEffect(() => () => {
    announce(HIDDEN);
  }, []);

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-gray-200 bg-white/95 px-5 py-3 backdrop-blur transition-transform duration-300 md:hidden ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!visible}
      >
        <p className="text-xs text-gray-500">
          From <span className="text-lg font-semibold text-navy">{fromPrice}</span> / night
        </p>
        <a href="#book" tabIndex={visible ? 0 : -1} className="rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white">
          Check availability
        </a>
      </div>
      <div className="h-16 md:hidden" aria-hidden="true" />
    </>
  );
}
