import type { ReactNode } from "react";

/** Plain reading layout shared by the policies and privacy pages. */
export function InfoPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-cream">
      <section className="bg-navy px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">{eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl" style={{ fontFamily: "var(--font-playfair)" }}>
            {title}
          </h1>
          <p className="mt-4 text-lg text-white/80">{intro}</p>
          {updated && <p className="mt-3 text-sm text-white/50">Last updated {updated}</p>}
        </div>
      </section>
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">{children}</div>
    </div>
  );
}

export function InfoSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mb-6 scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-gray-700 [&_a]:text-gold-dark [&_a]:underline [&_li]:ml-5 [&_ul]:list-disc [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}
