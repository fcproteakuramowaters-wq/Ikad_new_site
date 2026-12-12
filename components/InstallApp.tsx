"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// "Get the app" for the installable website (PWA).
// Android/Chrome: uses the browser's own install prompt.
// iPhone/iPad: Safari has no prompt, so we show the Share → Add to Home Screen steps.
// Hidden when the site is already running as an installed app.

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPrompt: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notify();
  });
}

type Mode = "hidden" | "prompt" | "ios";

function currentMode(): Mode {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "hidden";
  if (deferredPrompt) return "prompt";
  const ua = navigator.userAgent;
  const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return isIos ? "ios" : "hidden";
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function RegisterServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // The site works the same without it; only offline support is lost.
      });
    }
  }, []);
  return null;
}

export default function InstallApp({ className = "" }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, currentMode, () => "hidden" as Mode);
  const [showSteps, setShowSteps] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (showSteps) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [showSteps]);

  if (mode === "hidden") return null;

  const install = async () => {
    if (mode === "ios") return setShowSteps(true);
    const prompt = deferredPrompt;
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    deferredPrompt = null;
    notify();
  };

  return (
    <>
      <button type="button" onClick={install} className={className}>
        Get the Ikad app
      </button>
      {mode === "ios" && (
        <dialog
          ref={dialogRef}
          onClose={() => setShowSteps(false)}
          className="m-auto max-w-sm rounded-2xl p-0 text-gray-800 backdrop:bg-black/50"
        >
          <div className="p-6">
            <h2 className="text-xl font-semibold text-navy">Add Ikad Hotels to your iPhone</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">
              <li>
                Tap the <strong>Share</strong> button at the bottom of Safari (the square with an arrow).
              </li>
              <li>
                Scroll down and tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                Tap <strong>Add</strong>. The Ikad icon will appear on your home screen.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowSteps(false)}
              className="mt-6 w-full rounded-full bg-navy py-2.5 text-sm font-semibold text-white"
            >
              Got it
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
