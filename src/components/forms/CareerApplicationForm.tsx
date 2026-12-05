"use client";

import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { TurnstileWidget } from "@/components/forms/TurnstileWidget";
import { Button } from "@/components/ui/Button";

export function CareerApplicationForm({
  jobId,
  jobTitle,
  privacyNotice,
  turnstileSiteKey,
}: {
  jobId: string;
  jobTitle: string;
  privacyNotice?: string;
  turnstileSiteKey: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resume, setResume] = useState<File | null>(null);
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
    if (!resume) {
      setErrorMsg("Please attach your resume (PDF, max 2 MB).");
      return;
    }
    if (!turnstileToken) {
      setErrorMsg("Please complete the security verification check.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const fd = new FormData();
      fd.append("jobId", jobId);
      fd.append("fullName", fullName);
      fd.append("email", email);
      fd.append("phone", phone);
      fd.append("coverLetter", coverLetter);
      fd.append("resume", resume);
      fd.append("turnstileToken", turnstileToken);

      const res = await fetch("/api/applications", {
        method: "POST",
        body: fd,
      });

      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to submit application.");
        setTurnstileToken("");
        setResetSignal((s) => s + 1);
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      toast.success(data.message ?? "Application submitted.");
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-4 flex items-center gap-2 border border-emerald-700/30 bg-emerald-50 p-3 text-sm text-emerald-900">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Application received for {jobTitle}.</span>
      </div>
    );
  }

  if (!open) {
    return (
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={() => setOpen(true)}
      >
        Apply Now
      </Button>
    );
  }

  const inputStyles =
    "mt-1.5 w-full border border-[var(--lyck-border-strong)] bg-warm-champagne-light px-3.5 py-2.5 text-sm text-jet-black focus:border-deep-burgundy focus:outline-none";

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 space-y-4 border border-[var(--lyck-border-strong)] bg-warm-champagne-light p-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-base font-semibold text-jet-black">
          Apply for {jobTitle}
        </h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-ink-muted hover:text-deep-burgundy underline"
        >
          Close
        </button>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 border border-red-700/30 bg-red-50 p-3 text-xs text-red-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-heading text-xs font-semibold uppercase tracking-wider text-jet-black">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputStyles}
          />
        </div>
        <div>
          <label className="block font-heading text-xs font-semibold uppercase tracking-wider text-jet-black">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputStyles}
          />
        </div>
        <div>
          <label className="block font-heading text-xs font-semibold uppercase tracking-wider text-jet-black">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputStyles}
          />
        </div>
        <div>
          <label className="block font-heading text-xs font-semibold uppercase tracking-wider text-jet-black">
            Resume (PDF only, max 2 MB)
          </label>
          <input
            type="file"
            required
            accept="application/pdf"
            onChange={(e) => setResume(e.target.files?.[0] ?? null)}
            className={inputStyles}
          />
        </div>
      </div>

      <div>
        <label className="block font-heading text-xs font-semibold uppercase tracking-wider text-jet-black">
          Cover Note (Optional)
        </label>
        <textarea
          rows={3}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          className={inputStyles}
        />
      </div>

      <TurnstileWidget
        siteKey={turnstileSiteKey}
        onVerify={handleVerify}
        onExpire={handleExpire}
        resetSignal={resetSignal}
      />

      {privacyNotice && (
        <p className="text-xs leading-relaxed text-ink-muted">{privacyNotice}</p>
      )}

      <Button type="submit" variant="primary" size="md" disabled={submitting}>
        {submitting ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </span>
        ) : (
          "Submit Application"
        )}
      </Button>
    </form>
  );
}
