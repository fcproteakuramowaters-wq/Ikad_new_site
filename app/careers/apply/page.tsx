"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HIRING_WHATSAPP, OPEN_JOBS, START_OPTIONS, canStartInTime, findJob } from "@/lib/careers";

const MAX_CV_MB = 3;

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/20";
const labelClass = "block text-sm font-medium text-gray-800";

function ApplyForm() {
  const params = useSearchParams();
  const [role, setRole] = useState(findJob(params.get("role"))?.slug ?? "");
  const [start, setStart] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [applicantName, setApplicantName] = useState("");

  const job = findJob(role);
  const tooLate = start !== "" && !canStartInTime(start);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const data = new FormData(form);

    const cv = data.get("cv");
    if (cv instanceof File && cv.size > MAX_CV_MB * 1024 * 1024) {
      setError(`Your CV must be smaller than ${MAX_CV_MB} MB. Try saving it as a PDF.`);
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/careers/apply", { method: "POST", body: data });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error || "Something went wrong. Please try again.");
        setStatus("idle");
        return;
      }
      setApplicantName(String(data.get("name") || "").split(" ")[0]);
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(`We could not reach the server. Check your connection, or send your CV on WhatsApp to +${HIRING_WHATSAPP}.`);
      setStatus("idle");
    }
  };

  if (status === "done" && job) {
    const message = encodeURIComponent(
      `Hello, my name is ${applicantName}. I just applied online for the ${job.title} position (${job.branch}). Here is my short introduction video.`
    );
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
        <h2 className="text-2xl font-semibold text-navy" style={{ fontFamily: "var(--font-playfair)" }}>
          Thank you{applicantName ? `, ${applicantName}` : ""}!
        </h2>
        <p className="mt-3 text-gray-700">
          Your application for <strong>{job.title}</strong> ({job.branch}) has been received.
        </p>
        <p className="mt-6 font-semibold text-navy">One last step: send us a short video</p>
        <p className="mt-1 text-gray-700">
          Record about 1 minute introducing yourself and your experience, and send it to us on WhatsApp. Applications
          with a video are reviewed first.
        </p>
        <a
          href={`https://wa.me/${HIRING_WHATSAPP}?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-full bg-[#25D366] px-6 py-3 font-semibold text-white hover:opacity-90"
        >
          Send my video on WhatsApp
        </a>
        <p className="mt-6 text-sm text-gray-500">
          <Link href="/careers" className="underline">
            Back to careers
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-8 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
      {/* Hidden from people, filled in by bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-navy">Position</legend>
        <div>
          <label htmlFor="role" className={labelClass}>
            Position you are applying for *
          </label>
          <select id="role" name="role" required value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
            <option value="">Choose a position</option>
            {OPEN_JOBS.map((j) => (
              <option key={j.slug} value={j.slug}>
                {j.title} - {j.branch}
              </option>
            ))}
          </select>
        </div>

        {job && (
          <div className="rounded-xl bg-cream p-5 text-sm text-gray-700">
            <p>
              <strong className="text-navy">Pay:</strong> {job.pay ?? "Discussed at interview"}
            </p>
            <p className="mt-1">
              <strong className="text-navy">Schedule:</strong> {job.schedule}
            </p>
            <p className="mt-3 font-semibold text-navy">Terms</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {job.terms.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ul>
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-navy">About you</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>
              Full name *
            </label>
            <input id="name" name="name" required minLength={3} autoComplete="name" className={inputClass} />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>
              WhatsApp number *
            </label>
            <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="0803 123 4567" className={inputClass} />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>
              Email (optional)
            </label>
            <input id="email" name="email" type="email" autoComplete="email" className={inputClass} />
          </div>
          <div>
            <label htmlFor="area" className={labelClass}>
              Where do you live? *
            </label>
            <input id="area" name="area" required placeholder="e.g. Ikeja, Surulere, Ajah" className={inputClass} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-navy">Availability and experience</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="start" className={labelClass}>
              When can you start? *
            </label>
            <select id="start" name="start" required value={start} onChange={(e) => setStart(e.target.value)} className={inputClass}>
              <option value="">Choose one</option>
              {START_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="experience" className={labelClass}>
              Years of experience in this kind of role
            </label>
            <select id="experience" name="experience" className={inputClass} defaultValue="">
              <option value="">Choose one</option>
              <option>No experience yet</option>
              <option>Less than 1 year</option>
              <option>1 to 2 years</option>
              <option>3 to 5 years</option>
              <option>More than 5 years</option>
            </select>
          </div>
        </div>

        {tooLate && (
          <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
            We are filling these positions now and can only consider applicants who can start within 2 weeks. Please
            check our careers page again when you are free to start.
          </p>
        )}

        <div>
          <label htmlFor="lastJob" className={labelClass}>
            Where did you last work?
          </label>
          <input id="lastJob" name="lastJob" placeholder="Hotel or company name, and your role" className={inputClass} />
        </div>
        <div>
          <label htmlFor="referredBy" className={labelClass}>
            Who referred you? (agent, staff member or advert)
          </label>
          <input id="referredBy" name="referredBy" placeholder="e.g. Indeed, a friend, an agent's name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="about" className={labelClass}>
            Tell us briefly about yourself
          </label>
          <textarea id="about" name="about" rows={4} maxLength={1500} className={inputClass} />
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-navy">Your CV</legend>
        <div>
          <label htmlFor="cv" className={labelClass}>
            Upload your CV * <span className="font-normal text-gray-500">(PDF, Word or photo, up to {MAX_CV_MB} MB)</span>
          </label>
          <input
            id="cv"
            name="cv"
            type="file"
            required
            accept=".pdf,.doc,.docx,image/jpeg,image/png"
            className="mt-2 block w-full text-sm text-gray-700 file:mr-4 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
          />
        </div>
        <p className="text-sm text-gray-600">
          After you apply, you will be asked to send a short introduction video on WhatsApp.
        </p>
      </fieldset>

      <label className="flex items-start gap-3 text-sm text-gray-800">
        <input type="checkbox" name="acceptTerms" value="yes" required className="mt-1 h-4 w-4" />
        <span>I have read the pay and terms for this position and I accept them, and I agree to Ikad Hotels using my details and CV to consider my application (<Link href="/privacy" target="_blank" className="underline">privacy policy</Link>). *</span>
      </label>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending" || tooLate || !job}
        className="w-full rounded-full bg-navy py-3 font-semibold text-white transition-colors hover:bg-gold hover:text-navy disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "sending" ? "Sending your application..." : "Submit application"}
      </button>
    </form>
  );
}

export default function ApplyPage() {
  return (
    <div className="bg-cream">
      <section className="bg-navy px-5 py-12 text-white sm:px-8">
        <div className="mx-auto max-w-3xl">
          <Link href="/careers" className="text-sm text-white/70 hover:text-white">
            ← All positions
          </Link>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl" style={{ fontFamily: "var(--font-playfair)" }}>
            Apply to Ikad Hotels
          </h1>
          <p className="mt-2 text-white/80">It takes about 5 minutes. Fields marked * are required.</p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        <Suspense fallback={<p className="text-gray-600">Loading form...</p>}>
          <ApplyForm />
        </Suspense>
      </section>
    </div>
  );
}
