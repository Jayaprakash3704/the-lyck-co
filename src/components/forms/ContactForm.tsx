"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ContactFormProps {
  enabled: boolean;
  phaseOneNotice: string;
  options: Array<{ value: string; label: string }>;
}

export function ContactForm({
  enabled,
  phaseOneNotice,
  options,
}: ContactFormProps) {
  const inputStyles =
    "mt-2 w-full border border-[var(--lyck-border-strong)] bg-warm-champagne-light px-4 py-3 text-sm text-jet-black placeholder:text-ink-muted/60 focus:border-deep-burgundy focus:outline-none disabled:cursor-not-allowed disabled:bg-warm-champagne/60 disabled:opacity-70";

  const labelStyles =
    "block font-heading text-xs font-semibold uppercase tracking-[0.16em] text-jet-black";

  return (
    <form
      onSubmit={(e) => {
        if (!enabled) {
          e.preventDefault();
        }
      }}
      className="border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-7 sm:p-10"
    >
      {!enabled && (
        <div
          role="status"
          className="mb-8 flex items-start gap-3 border border-deep-burgundy/30 bg-warm-champagne p-4 text-sm leading-relaxed text-deep-burgundy"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{phaseOneNotice}</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-full-name" className={labelStyles}>
            Full Name
          </label>
          <input
            id="contact-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            disabled={!enabled}
            required
            className={inputStyles}
          />
        </div>

        <div>
          <label htmlFor="contact-email" className={labelStyles}>
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            disabled={!enabled}
            required
            className={inputStyles}
          />
        </div>

        <div>
          <label htmlFor="contact-phone" className={labelStyles}>
            Phone Number
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Optional contact number"
            disabled={!enabled}
            className={inputStyles}
          />
        </div>

        <div>
          <label htmlFor="contact-interest" className={labelStyles}>
            Interested Service or Division
          </label>
          <select
            id="contact-interest"
            name="interest"
            disabled={!enabled}
            defaultValue=""
            className={inputStyles}
          >
            <option value="" disabled>
              Select a division or service
            </option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className={labelStyles}>
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            placeholder="Tell us about your event, timeline, or enquiry..."
            disabled={!enabled}
            required
            className={inputStyles}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--lyck-border)] pt-6">
        <Button type="submit" variant="primary" size="lg" disabled={!enabled}>
          {enabled ? "Send Enquiry" : "Submissions Unavailable (Phase 1)"}
        </Button>
        {!enabled && (
          <p className="text-xs text-ink-muted">
            Form submission will be enabled in Phase 2.
          </p>
        )}
      </div>
    </form>
  );
}
