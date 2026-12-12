import Link from "next/link";
import type { Metadata } from "next";
import { BRANCH_ADDRESS, OPEN_JOBS, type Branch } from "@/lib/careers";

export const metadata: Metadata = {
  alternates: { canonical: "/careers" },
  title: { absolute: "Careers at Ikad Hotels Lagos | Hotel Jobs in Victoria Island & Yaba" },
  description:
    "Hotel jobs at Ikad Hotels, Lagos: front desk, housekeeping, security and kitchen roles in Victoria Island and Yaba. See the pay and terms, then apply online in minutes.",
  openGraph: {
    title: "Careers at Ikad Hotels",
    description: "Front desk, housekeeping, security and kitchen jobs in Victoria Island and Yaba. Apply online.",
    url: "/careers",
    type: "website",
  },
};

const BRANCHES: Branch[] = ["Victoria Island", "Yaba"];

const STEPS = [
  { title: "Apply online", body: "Choose a position, read the terms and send your details and CV." },
  { title: "Send a short video", body: "Introduce yourself on WhatsApp in about one minute." },
  { title: "Get a call", body: "Shortlisted applicants hear from us on WhatsApp, usually within a few days." },
];

export default function CareersPage() {
  return (
    <div className="bg-cream">
      <section className="bg-navy px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Careers</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl" style={{ fontFamily: "var(--font-playfair)" }}>
            Work with Ikad Hotels
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            We are hiring in Victoria Island and Yaba. The pay and terms for every role are listed below, so you know
            exactly what to expect before you apply.
          </p>
          <p className="mt-3 max-w-2xl text-sm text-white/60">
            We are filling these positions now. Please apply only if you can start within the next two weeks.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <ol className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-xl bg-white p-5 shadow-sm">
              <span className="text-sm font-semibold text-gold-dark">Step {index + 1}</span>
              <h2 className="mt-1 font-semibold text-navy">{step.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{step.body}</p>
            </li>
          ))}
        </ol>

        {BRANCHES.map((branch) => {
          const jobs = OPEN_JOBS.filter((job) => job.branch === branch);
          if (jobs.length === 0) return null;
          return (
            <div key={branch} className="mt-14">
              <h2 className="text-2xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
                {branch}
              </h2>
              <p className="mt-1 text-sm text-gray-500">{BRANCH_ADDRESS[branch]}</p>

              <div className="mt-6 grid gap-6">
                {jobs.map((job) => (
                  <article key={job.slug} id={job.slug} className="scroll-mt-24 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-semibold text-navy">{job.title}</h3>
                        <p className="mt-1 text-gray-600">{job.summary}</p>
                      </div>
                      <Link
                        href={`/careers/apply?role=${job.slug}`}
                        className="shrink-0 rounded-full bg-navy px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-gold hover:text-navy"
                      >
                        Apply now
                      </Link>
                    </div>

                    <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-lg bg-cream p-4">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Pay</dt>
                        <dd className="mt-1 font-medium text-navy">{job.pay ?? "Discussed at interview"}</dd>
                      </div>
                      <div className="rounded-lg bg-cream p-4">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500">Schedule</dt>
                        <dd className="mt-1 font-medium text-navy">{job.schedule}</dd>
                      </div>
                    </dl>

                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      <div>
                        <h4 className="text-sm font-semibold text-navy">What you will do</h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                          {job.duties.map((duty) => (
                            <li key={duty}>{duty}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-navy">Terms</h4>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
                          {job.terms.map((term) => (
                            <li key={term}>{term}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}

        {OPEN_JOBS.length === 0 && (
          <p className="mt-12 rounded-xl bg-white p-8 text-center text-gray-600 shadow-sm">
            We have no open positions right now. Please check back soon.
          </p>
        )}
      </section>
    </div>
  );
}
