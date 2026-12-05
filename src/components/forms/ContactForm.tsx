"use client";

import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { TurnstileWidget } from "@/components/forms/TurnstileWidget";
import { Button } from "@/components/ui/Button";

interface ContactFormProps {
  enabled: boolean;
  disabledNotice: string;
  privacyNotice?: string;
  turnstileSiteKey: string | null;
  options: Array<{ value: string; label: string }>;
}

export function ContactForm({
  enabled,
  disabledNotice,
  privacyNotice,
  turnstileSiteKey,
  options,
}: ContactFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("");
  const [message, setMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVerify = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const handleExpire = useCallback(() => {
    setTurnstileToken("");
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!enabled) return;

    if (!turnstileToken) {
      setErrorMsg("Please complete the security verification check.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
          interest: interest || undefined,
          message,
          turnstileToken,
        }),
      });

      const data = (await res.json()) as { error?: string; message?: string };

      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to submit your enquiry.");
        setTurnstileToken("");
        setResetSignal((s) => s + 1);
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      toast.success(data.message ?? "Enquiry submitted successfully.");
      setFullName("");
      setEmail("");
      setPhone("");
      setInterest("");
      setMessage("");
      setTurnstileToken("");
      setResetSignal((s) => s + 1);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputStyles =
    "mt-2 w-full border border-[var(--lyck-border-strong)] bg-warm-champagne-light px-4 py-3 text-sm text-jet-black placeholder:text-ink-muted/60 focus:border-deep-burgundy focus:outline-none disabled:cursor-not-allowed disabled:bg-warm-champagne/60 disabled:opacity-70";

  const labelStyles =
    "block font-heading text-xs font-semibold uppercase tracking-[0.16em] text-jet-black";

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-7 sm:p-10"
    >
      {!enabled && (
        <div
          role="status"
          className="mb-8 flex items-start gap-3 border border-deep-burgundy/30 bg-warm-champagne p-4 text-sm leading-relaxed text-deep-burgundy"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{disabledNotice}</p>
        </div>
      )}

      {submitted && (
        <div
          role="status"
          className="mb-8 flex items-start gap-3 border border-emerald-700/30 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Thank you for reaching out. Your enquiry has been received and our team will respond shortly.
          </p>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 border border-red-700/30 bg-red-50 p-4 text-sm leading-relaxed text-red-900"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{errorMsg}</p>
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
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={!enabled || submitting}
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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!enabled || submitting}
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
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={!enabled || submitting}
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
            disabled={!enabled || submitting}
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            className={inputStyles}
          >
            <option value="">Select a division or service</option>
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
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={!enabled || submitting}
            required
            minLength={10}
            className={inputStyles}
          />
        </div>

        {enabled && (
          <div className="sm:col-span-2">
            <TurnstileWidget
              siteKey={turnstileSiteKey}
              onVerify={handleVerify}
              onExpire={handleExpire}
              resetSignal={resetSignal}
            />
          </div>
        )}
      </div>

      {privacyNotice && (
        <p className="mt-6 text-xs leading-relaxed text-ink-muted">
          {privacyNotice}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--lyck-border)] pt-6">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!enabled || submitting}
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending...
            </span>
          ) : enabled ? (
            "Send Enquiry"
          ) : (
            "Submissions Unavailable"
          )}
        </Button>
      </div>
    </form>
  );
}
