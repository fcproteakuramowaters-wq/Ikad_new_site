import nodemailer from "nodemailer";

// One place that builds the SMTP connection for each hotel mailbox.
// Prefer location-specific host if provided, then global SMTP_HOST, then Zoho default.
export const createTransporter = (location: string) => {
  const viHost = process.env.VI_SMTP_HOST || process.env.SMTP_HOST || "smtppro.zoho.com";
  const yabaHost = process.env.YABA_SMTP_HOST || process.env.SMTP_HOST || "smtppro.zoho.com";

  if (location === "victoria-island") {
    return nodemailer.createTransport({
      host: viHost,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.VI_SMTP_USER || "reservations.vi@ikadhotels.com",
        pass: process.env.VI_SMTP_PASSWORD || "REMOVED-ROTATED-SECRET",
      },
    });
  }
  return nodemailer.createTransport({
    host: yabaHost,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.YABA_SMTP_USER || "reservations.bw@ikadhotels.com",
      pass: process.env.YABA_SMTP_PASSWORD || "REMOVED-ROTATED-SECRET",
    },
  });
};

export const smtpUserFor = (location: string) =>
  location === "victoria-island"
    ? process.env.VI_SMTP_USER || "reservations.vi@ikadhotels.com"
    : process.env.YABA_SMTP_USER || "reservations.bw@ikadhotels.com";
