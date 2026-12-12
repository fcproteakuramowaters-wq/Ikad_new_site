"use client";

import { FormEvent, useState } from "react";
import { MailIcon, PhoneIcon } from "@/components/Icons";
import { POLICIES } from "@/lib/policies";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    hotel: "",
    subject: "",
    message: "",
    website: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    setSubmitMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSubmitMessage(result.error || "Something went wrong. Please try again or WhatsApp us.");
        return;
      }
      setSubmitMessage("Thank you, your message has been sent. Our reservations team will reply by phone, WhatsApp or email.");
      setFormData({ name: "", email: "", phone: "", hotel: "", subject: "", message: "", website: "" });
    } catch {
      setSubmitMessage("We couldn't reach the server. Check your connection, or WhatsApp us on +234 916 373 8458 (VI) or +234 814 731 8331 (Yaba).");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gray-100 py-12 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Contact Us</h1>
          <p className="text-lg text-gray-700">
            We&apos;d love to hear from you. Get in touch with our team for any inquiries or bookings.
          </p>
        </div>
      </section>

      {/* Contact Information & Form Section */}
      <section className="max-w-6xl mx-auto py-16 px-6">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h2 className="text-3xl font-bold mb-8 text-gray-900">Get in Touch</h2>

            {/* Victoria Island Contact */}
            <article className="mb-8 p-6 bg-gray-50 rounded-lg">
              <h3 className="text-xl font-bold mb-4 text-gray-900">
                🏨 Victoria Island
              </h3>
              <p className="text-gray-700 mb-3">
                <strong>Address:</strong><br />
                204B, Etim Inyang Crescent<br />
                Eko Hotel Roundabout<br />
                Victoria Island, Lagos, Nigeria
              </p>
              <p className="text-gray-700 mb-3">
                <strong>Phone:</strong><br />
                <a
                  href="tel:09163738458"
                  className="text-blue-600 hover:underline font-medium"
                >
                  <PhoneIcon className="inline h-4 w-4 align-[-2px]" /> +234 916 373 8458
                </a>
              </p>
              <p className="text-gray-700">
                <strong>Email:</strong><br />
                <a
                  href="mailto:reservations.vi@ikadhotels.com"
                  className="text-blue-600 hover:underline font-medium"
                >
                  <MailIcon className="inline h-4 w-4 align-[-2px]" /> reservations.vi@ikadhotels.com
                </a>
              </p>
            </article>

            {/* Yaba Contact */}
            <article className="mb-8 p-6 bg-gray-50 rounded-lg">
              <h3 className="text-xl font-bold mb-4 text-gray-900">
                🏨 Yaba
              </h3>
              <p className="text-gray-700 mb-3">
                <strong>Address:</strong><br />
                270 Borno Way, Adekunle, Lagos 100001, Lagos<br />
                <span className="text-sm text-gray-600">(Formerly Coolio Hotel)</span>
              </p>
              <p className="text-gray-700 mb-3">
                <strong>Phone:</strong><br />
                <a
                  href="tel:08147318331"
                  className="text-blue-600 hover:underline font-medium"
                >
                  <PhoneIcon className="inline h-4 w-4 align-[-2px]" /> +234 814 731 8331
                </a>
              </p>
              <p className="text-gray-700">
                <strong>Email:</strong><br />
                <a
                  href="mailto:reservations.bw@ikadhotels.com"
                  className="text-blue-600 hover:underline font-medium"
                >
                  <MailIcon className="inline h-4 w-4 align-[-2px]" /> reservations.bw@ikadhotels.com
                </a>
              </p>
            </article>

            {/* General Inquiries */}
            <article className="mb-8 p-6 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="text-xl font-bold mb-4 text-gray-900">
                📞 General Inquiries
              </h3>
              <p className="text-gray-700 mb-3">
                <strong>Phone:</strong><br />
                <a
                  href="tel:09163738458"
                  className="text-blue-600 hover:underline font-medium"
                >
                  <PhoneIcon className="inline h-4 w-4 align-[-2px]" /> +234 916 373 8458
                </a>
              </p>
              <p className="text-gray-700">
                <strong>Email:</strong><br />
                <a
                  href="mailto:reservations.vi@ikadhotels.com"
                  className="text-blue-600 hover:underline font-medium"
                >
                  <MailIcon className="inline h-4 w-4 align-[-2px]" /> reservations.vi@ikadhotels.com
                </a>
              </p>
            </article>

            {/* Opening hours */}
            <article className="p-6 bg-blue-50 rounded-lg">
              <h3 className="text-xl font-bold mb-4 text-gray-900">
                🕐 Opening Hours
              </h3>
              <p className="text-gray-700">{POLICIES.frontDesk} You can call or WhatsApp either hotel at any time.</p>
              <p className="text-gray-700 mt-3">
                Check-in from {POLICIES.checkIn}, check-out by {POLICIES.checkOut}.
              </p>
            </article>
          </div>

          {/* Contact Form */}
          <div>
            <h2 className="text-3xl font-bold mb-8 text-gray-900">Send us a Message</h2>

            {submitMessage && (
              <div
                className={`mb-6 p-4 rounded-lg ${
                  submitMessage.includes("Thank you")
                    ? "bg-green-50 border border-green-200 text-green-800"
                    : "bg-red-50 border border-red-200 text-red-800"
                }`}
              >
                {submitMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="relative space-y-5">
              <div>
                <label htmlFor="name" className="block text-gray-700 font-medium mb-2">
                  Full Name *
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="email" className="block text-gray-700 font-medium mb-2">
                    Email (optional)
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-gray-700 font-medium mb-2">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="0803 123 4567"
                    required
                    className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
                </label>
              </div>

              <div>
                <label htmlFor="hotel" className="block text-gray-700 font-medium mb-2">
                  Which hotel? *
                </label>
                <select
                  id="hotel"
                  name="hotel"
                  value={formData.hotel}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Choose a hotel</option>
                  <option value="victoria-island">Victoria Island</option>
                  <option value="yaba">Yaba</option>
                  <option value="not-sure">Not sure yet</option>
                </select>
              </div>

              <div>
                <label htmlFor="subject" className="block text-gray-700 font-medium mb-2">
                  Subject *
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Select a subject</option>
                  <option value="booking">Booking Inquiry</option>
                  <option value="event">Event Booking</option>
                  <option value="feedback">Feedback</option>
                  <option value="complaint">Complaint</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-gray-700 font-medium mb-2">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us more about your inquiry..."
                  required
                  rows={6}
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-black text-white px-6 py-3 rounded font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>

              <p className="text-sm text-gray-600">
                * Required fields. For a faster reply, WhatsApp the hotel directly.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-gray-50 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <details className="bg-white p-6 rounded-lg shadow-sm cursor-pointer">
              <summary className="font-bold text-gray-900 hover:text-blue-600">
                What is your cancellation policy?
              </summary>
              <p className="text-gray-700 mt-3">
                {POLICIES.refunds} If your plans change, contact reservations as early as possible and we will do our best to help.
              </p>
            </details>

            <details className="bg-white p-6 rounded-lg shadow-sm cursor-pointer">
              <summary className="font-bold text-gray-900 hover:text-blue-600">
                Do you offer group discounts?
              </summary>
              <p className="text-gray-700 mt-3">
                For group bookings and long stays, contact our reservations team by phone or WhatsApp for a quote.
              </p>
            </details>

            <details className="bg-white p-6 rounded-lg shadow-sm cursor-pointer">
              <summary className="font-bold text-gray-900 hover:text-blue-600">
                What payment methods do you accept?
              </summary>
              <p className="text-gray-700 mt-3">
                {POLICIES.payment} Our reservations team will tell you the payment options available when they confirm your booking. {POLICIES.refunds}
              </p>
            </details>

            <details className="bg-white p-6 rounded-lg shadow-sm cursor-pointer">
              <summary className="font-bold text-gray-900 hover:text-blue-600">
                Can I modify my booking?
              </summary>
              <p className="text-gray-700 mt-3">
                Contact our reservations team by phone or WhatsApp as early as possible. Changes to dates or room types depend on availability.
              </p>
            </details>

            <details className="bg-white p-6 rounded-lg shadow-sm cursor-pointer">
              <summary className="font-bold text-gray-900 hover:text-blue-600">
                What are your check-in and check-out times?
              </summary>
              <p className="text-gray-700 mt-3">
                Check-in is from {POLICIES.checkIn} and check-out is by {POLICIES.checkOut}. {POLICIES.earlyCheckIn} {POLICIES.lateCheckOut}
              </p>
            </details>

            <details className="bg-white p-6 rounded-lg shadow-sm cursor-pointer">
              <summary className="font-bold text-gray-900 hover:text-blue-600">
                How many guests can stay in a room?
              </summary>
              <p className="text-gray-700 mt-3">
                A maximum of {POLICIES.maxGuests} guests per room. For larger groups, please book more than one room.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
