import { NextRequest, NextResponse } from "next/server";
import { createTransporter, smtpUserFor } from "@/lib/mailer";
import { BRANCH_ADDRESS, START_OPTIONS, canStartInTime, findJob, HIRING_WHATSAPP } from "@/lib/careers";

// Vercel caps request bodies at 4.5 MB, so the CV must stay well under that.
const MAX_CV_BYTES = 3 * 1024 * 1024;
const CV_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const text = (form: FormData, key: string, max = 300) => String(form.get(key) ?? "").trim().slice(0, max);

/** Turns a Nigerian phone number into digits for a wa.me link (0803... -> 234803...). */
const toWhatsAppDigits = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return digits;
};

export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Your application could not be read. Please try again." }, { status: 400 });
  }

  // Bots fill every field, people never see this one.
  if (text(form, "website")) {
    return NextResponse.json({ success: true });
  }

  const job = findJob(text(form, "role"));
  const name = text(form, "name", 120);
  const phone = text(form, "phone", 30);
  const email = text(form, "email", 160);
  const area = text(form, "area", 120);
  const start = text(form, "start", 40);
  const experience = text(form, "experience", 60);
  const lastJob = text(form, "lastJob", 200);
  const referredBy = text(form, "referredBy", 120);
  const about = text(form, "about", 1500);
  const acceptedTerms = text(form, "acceptTerms") === "yes";
  const cv = form.get("cv");

  const errors: string[] = [];
  if (!job) errors.push("Choose the position you are applying for.");
  if (name.length < 3) errors.push("Enter your full name.");
  if (phone.replace(/\D/g, "").length < 10) errors.push("Enter a valid phone number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email address or leave it empty.");
  if (!area) errors.push("Tell us where you live.");
  if (!START_OPTIONS.some((o) => o.value === start)) errors.push("Tell us when you can start.");
  else if (!canStartInTime(start)) errors.push("We are only hiring people who can start within 2 weeks.");
  if (!acceptedTerms) errors.push("You must accept the terms of the position.");
  if (!(cv instanceof File) || cv.size === 0) errors.push("Attach your CV.");
  else if (cv.size > MAX_CV_BYTES) errors.push("Your CV must be smaller than 3 MB.");
  else if (!CV_TYPES.has(cv.type)) errors.push("Your CV must be a PDF, Word document or photo (JPG/PNG).");

  if (errors.length > 0 || !job || !(cv instanceof File)) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  }

  const startLabel = START_OPTIONS.find((o) => o.value === start)?.label ?? start;
  const waDigits = toWhatsAppDigits(phone);
  const location = job.branch === "Victoria Island" ? "victoria-island" : "yaba";
  const transporter = createTransporter(location);
  const from = smtpUserFor(location);
  const hiringEmail = process.env.CAREERS_EMAIL || from;

  const rows: Array<[string, string]> = [
    ["Position", `${job.title}, ${job.branch}`],
    ["Name", name],
    ["Phone / WhatsApp", phone],
    ["Email", email || "Not given"],
    ["Lives in", area],
    ["Can start", startLabel],
    ["Experience", experience || "Not given"],
    ["Last workplace", lastJob || "Not given"],
    ["Referred by", referredBy || "Not given"],
    ["Accepted terms", "Yes"],
  ];

  const html = `
    <div style="font-family:Arial,sans-serif;color:#1a2332;max-width:620px">
      <h2 style="margin:0 0 4px">New job application</h2>
      <p style="margin:0 0 16px;color:#555">${escapeHtml(job.title)}, ${escapeHtml(job.branch)}</p>
      <table style="border-collapse:collapse;width:100%">
        ${rows
          .map(
            ([label, value]) =>
              `<tr><td style="padding:6px 10px;border:1px solid #eee;background:#faf7f2;width:160px"><strong>${escapeHtml(label)}</strong></td><td style="padding:6px 10px;border:1px solid #eee">${escapeHtml(value)}</td></tr>`
          )
          .join("")}
      </table>
      ${about ? `<p style="margin:16px 0 4px"><strong>About them</strong></p><p style="margin:0;white-space:pre-wrap">${escapeHtml(about)}</p>` : ""}
      <p style="margin:20px 0">
        <a href="https://wa.me/${waDigits}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none;font-weight:bold">Chat with ${escapeHtml(name.split(" ")[0])} on WhatsApp</a>
      </p>
      <p style="color:#777;font-size:12px">CV attached. The applicant was asked to send a short introduction video to WhatsApp +${HIRING_WHATSAPP}.</p>
    </div>`;

  try {
    await transporter.sendMail({
      from,
      to: hiringEmail,
      cc: process.env.ADMIN_EMAIL,
      replyTo: email || undefined,
      subject: `Job application: ${job.title} (${job.branch}) - ${name} - can start ${startLabel.toLowerCase()}`,
      html,
      attachments: [
        {
          filename: cv.name || "cv",
          content: Buffer.from(await cv.arrayBuffer()),
          contentType: cv.type,
        },
      ],
    });
  } catch (error) {
    console.error("[careers/apply] Could not send application email:", error);
    return NextResponse.json(
      { error: `We could not submit your application right now. Please send your CV on WhatsApp to +${HIRING_WHATSAPP}.` },
      { status: 502 }
    );
  }

  if (email) {
    // The applicant's copy is a courtesy: if it fails, the application has still reached the hotel.
    try {
      await transporter.sendMail({
        from,
        to: email,
        replyTo: hiringEmail,
        subject: `We received your application - ${job.title}, Ikad Hotels ${job.branch}`,
        html: `
          <div style="font-family:Arial,sans-serif;color:#1a2332;max-width:560px">
            <p>Dear ${escapeHtml(name)},</p>
            <p>Thank you for applying for the <strong>${escapeHtml(job.title)}</strong> position at Ikad Hotels, ${escapeHtml(job.branch)} (${escapeHtml(BRANCH_ADDRESS[job.branch])}).</p>
            <p>If you have not done so already, please send a short video (about 1 minute) introducing yourself on WhatsApp to <strong>+${HIRING_WHATSAPP}</strong>. Shortlisted applicants will be contacted on WhatsApp.</p>
            <p>Kind regards,<br/>Ikad Hotels Management</p>
          </div>`,
      });
    } catch (error) {
      console.error("[careers/apply] Applicant copy failed:", error);
    }
  }

  return NextResponse.json({ success: true });
}
