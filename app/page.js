
"use client";

import { useState } from "react";

export default function Home() {
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    setStatus("Submitting your enquiry...");
    setIsError(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setStatus(result.error || "Something went wrong.");
        setIsError(true);
        return;
      }

      setStatus(result.message);
      setIsError(false);
      form.reset();
    } catch (error) {
      setStatus("Unable to connect to the server. Please try again.");
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#050810] text-white">
      {/* Navigation */}
      <nav className="flex items-center justify-between border-b border-[#1c2c4a] bg-[#080e1c] px-8 py-5">
        <h1 className="text-2xl font-bold tracking-wide text-[#7899d4]">
          LeadDesk
        </h1>

        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-slate-400 sm:block">
            Customer Enquiry Portal
          </span>

          <a
            href="/admin/login"
            className="rounded-full border border-[#456ba9] bg-[#0b1426] px-5 py-2 text-sm font-semibold text-[#9bb9ed] transition hover:bg-[#294875] hover:text-white"
          >
            Admin Login
          </a>
        </div>
      </nav>

      {/* Main Content */}
      <section className="mx-auto grid max-w-6xl gap-14 px-6 py-20 md:grid-cols-2">
        {/* Welcome Section */}
        <div className="flex flex-col justify-center">
          <p className="mb-5 text-sm font-semibold tracking-[3px] text-[#7899d4]">
            WELCOME TO LEADDESK
          </p>

          <h2 className="mb-6 text-5xl font-bold leading-tight">
            Let&apos;s discuss your
            <span className="block text-[#7899d4]">
              next big idea.
            </span>
          </h2>

          <p className="max-w-md text-lg leading-8 text-slate-400">
            Have a project in mind? Tell us about your requirements.
            Our team will review your enquiry and get in touch with you.
          </p>

          <div className="mt-10 h-1 w-24 rounded-full bg-[#456ba9]" />
        </div>

        {/* Enquiry Form */}
        <div className="rounded-2xl border border-[#263958] bg-[#0b1426] p-8 shadow-2xl shadow-black/40">
          <h2 className="mb-2 text-2xl font-bold">
            Submit an Enquiry
          </h2>

          <p className="mb-7 text-sm text-slate-400">
            Fill in your details to get started.
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Full Name <span className="text-red-400">*</span>
              </label>

              <input
                type="text"
                name="name"
                required
                minLength={2}
                placeholder="Enter your full name"
                className="w-full rounded-lg border border-[#293b5c] bg-[#080e1c] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-[#7899d4]"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email Address <span className="text-red-400">*</span>
              </label>

              <input
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                className="w-full rounded-lg border border-[#293b5c] bg-[#080e1c] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-[#7899d4]"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Phone Number <span className="text-red-400">*</span>
              </label>

              <input
                type="tel"
                name="phone"
                required
                pattern="[6-9][0-9]{9}"
                title="Enter a valid 10-digit Indian mobile number starting with 6, 7, 8 or 9."
                placeholder="Enter 10-digit phone number"
                className="w-full rounded-lg border border-[#293b5c] bg-[#080e1c] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-[#7899d4]"
              />
            </div>

            {/* Company Name */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Company Name <span className="text-red-400">*</span>
              </label>

              <input
                type="text"
                name="company"
                required
                placeholder="Enter your company name"
                className="w-full rounded-lg border border-[#293b5c] bg-[#080e1c] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-[#7899d4]"
              />
            </div>

            {/* Budget */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Budget <span className="text-red-400">*</span>
              </label>

              <select
                name="budget"
                defaultValue=""
                required
                className="w-full rounded-lg border border-[#293b5c] bg-[#080e1c] px-4 py-3 text-white outline-none focus:border-[#7899d4]"
              >
                <option value="" disabled>
                  Select your budget
                </option>

                <option value="Below ₹50,000">
                  Below ₹50,000
                </option>

                <option value="₹50,000 - ₹1,00,000">
                  ₹50,000 - ₹1,00,000
                </option>

                <option value="₹1,00,000 - ₹5,00,000">
                  ₹1,00,000 - ₹5,00,000
                </option>

                <option value="Above ₹5,00,000">
                  Above ₹5,00,000
                </option>
              </select>
            </div>

            {/* Message */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Message <span className="text-red-400">*</span>
              </label>

              <textarea
                name="message"
                rows={4}
                required
                minLength={10}
                placeholder="Tell us about your requirements"
                className="w-full rounded-lg border border-[#293b5c] bg-[#080e1c] px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-[#7899d4]"
              />
            </div>

            {/* Honeypot Spam Protection */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
            />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#294875] py-3 font-semibold text-white transition hover:bg-[#365d91] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit Enquiry →"}
            </button>

            {/* Server Response */}
            {status && (
              <p
                role="status"
                aria-live="polite"
                className={`text-sm ${
                  isError ? "text-red-400" : "text-[#7899d4]"
                }`}
              >
                {status}
              </p>
            )}

            <p className="text-xs text-slate-400">
              <span className="text-red-400">*</span> Required fields
            </p>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1c2c4a] bg-[#080e1c] py-6 text-center text-sm text-slate-500">
        © 2026 LeadDesk. All rights reserved.
      </footer>
    </main>
  );
}
