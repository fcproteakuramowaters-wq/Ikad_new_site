import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Pay for your stay | Ikad Hotels" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const dynamic = "force-dynamic";

export default function PayLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-[70vh] bg-cream">{children}</div>;
}
