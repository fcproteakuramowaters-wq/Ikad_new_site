import Link from "next/link";
import type { Metadata } from "next";
import { InfoPage, InfoSection } from "@/components/InfoPage";
import { HOTELS } from "@/lib/hotels";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: { absolute: "Privacy Policy | Ikad Hotels Lagos" },
  description:
    "What personal details Ikad Hotels collects through this website, why, how long we keep them, and how to ask us to see or delete them.",
  openGraph: { title: "Ikad Hotels privacy policy", url: "/privacy", type: "website" },
};

// Retention periods. Keep these in step with what the hotel actually does.
const CHAT_DAYS = 90;
const ENQUIRY_YEARS = 2;
const CV_MONTHS = 6;

const PRIVACY_EMAIL = HOTELS["victoria-island"].email;

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Your details"
      title="Privacy policy"
      intro="This explains what we collect when you use ikadhotels.com, what we do with it, and the choices you have."
      updated="12 December 2026"
    >
      <InfoSection title="Who we are">
        <p>
          This website belongs to Ikad Hotel and Suite, which runs two hotels in Lagos: Victoria Island (204B Etim Inyang
          Crescent) and Yaba. We decide how the details you give us here are used, and we handle them in line with the
          Nigeria Data Protection Act 2023.
        </p>
        <p>
          For any privacy question or request, email <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a> with
          &ldquo;Privacy&rdquo; in the subject.
        </p>
      </InfoSection>

      <InfoSection title="What we collect and why">
        <ul>
          <li>
            <strong>Booking requests:</strong> your name, phone or WhatsApp number, email (if you give it), dates, room
            and any notes. We use these to check availability, contact you and get your room ready.
          </li>
          <li>
            <strong>Contact form:</strong> your name, phone, email (if given) and your message, so we can reply.
          </li>
          <li>
            <strong>Job applications:</strong> your name, contact details, the role, when you can start and your CV. We
            use these only to consider you for work with us.
          </li>
          <li>
            <strong>Online payments:</strong> when the hotel sends you a payment link, we keep your name, phone, email,
            stay details, the amount and the Paystack reference, so we can confirm your room and keep our accounts.
            Your card or bank details go straight to Paystack; we never see or store them.
          </li>
          <li>
            <strong>Chat assistant:</strong> the messages you type in the chat window, so it can answer you and so our
            management can check the answers it gives. Please do not type card numbers, ID numbers or passwords in the
            chat.
          </li>
          <li>
            <strong>Basic technical data:</strong> your IP address is checked briefly to stop spam and abuse of our
            forms and chat. It is not stored with your messages.
          </li>
        </ul>
        <p>
          We do not use advertising trackers or cookies to follow you, and we
          do not sell your details to anyone. We measure how fast our pages load with Vercel Speed Insights, which
          collects anonymous performance figures and sets no cookies. The maps on our hotel pages are provided by Google, which may set its own cookies when a map loads.
        </p>
      </InfoSection>

      <InfoSection title="Our reasons for using your details">
        <ul>
          <li>Booking requests and contact messages: to take the steps you asked for before a stay.</li>
          <li>Online payments: to carry out the booking you made with us, and to meet our accounting duties.</li>
          <li>Job applications: your consent, which you give when you apply.</li>
          <li>Spam protection and checking chat answers: our legitimate interest in running a safe, reliable website.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Who else handles your details">
        <p>We use a small number of service providers to run the website. They only process your details for us:</p>
        <ul>
          <li>Vercel, which hosts the website and stores chat conversations privately.</li>
          <li>Zoho, which delivers the emails sent from our forms to the hotel and to you.</li>
          <li>Groq, which runs the AI model that writes the chat assistant&rsquo;s replies.</li>
          <li>Paystack, which processes online payments.</li>
        </ul>
        <p>
          Some of these providers process data outside Nigeria, mainly in the United States. We use them because they
          provide contractual and security protections for the data they handle. We may also share details if the law
          requires it.
        </p>
      </InfoSection>

      <InfoSection title="How long we keep it">
        <ul>
          <li>Chat conversations are deleted automatically after {CHAT_DAYS} days.</li>
          <li>
            Booking requests and contact messages are kept for up to {ENQUIRY_YEARS} years, then deleted, unless they
            become part of a stay record we must keep for longer.
          </li>
          <li>CVs from applicants we do not hire are deleted within {CV_MONTHS} months.</li>
          <li>Payment records are kept for as long as Nigerian tax and accounting rules require.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Your rights">
        <p>Under the Nigeria Data Protection Act you can ask us to:</p>
        <ul>
          <li>tell you what details we hold about you and give you a copy;</li>
          <li>correct details that are wrong;</li>
          <li>delete your details, where we no longer need to keep them;</li>
          <li>stop or limit how we use them, or withdraw consent you gave earlier.</li>
        </ul>
        <p>
          Email <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a> and we will reply within 30 days. If you are not
          happy with our answer, you can complain to the Nigeria Data Protection Commission (ndpc.gov.ng).
        </p>
      </InfoSection>

      <InfoSection title="Keeping it safe">
        <p>
          Form emails go only to the hotel&rsquo;s own inboxes. Chat records can only be opened by hotel management
          through a password-protected page. The website runs over an encrypted connection (HTTPS).
        </p>
      </InfoSection>

      <InfoSection title="Changes">
        <p>
          If we change how we use your details, we will update this page and the date at the top. See also our{" "}
          <Link href="/policies">hotel policies</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
