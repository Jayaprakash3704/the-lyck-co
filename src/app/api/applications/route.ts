import { NextResponse, type NextRequest } from "next/server";
import {
  checkDuplicateSubmission,
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
} from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import {
  ALLOWED_RESUME_MIMES,
  MEDIA_LIMITS,
  generateUniqueStoragePath,
  validateFileMagicBytes,
} from "@/lib/storage/media";
import { createPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { applicationSubmissionSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`applications:${ip}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const parsed = applicationSubmissionSchema.safeParse({
    jobId: formData.get("jobId"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    coverLetter: formData.get("coverLetter") || undefined,
    turnstileToken: formData.get("turnstileToken"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid application input." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const resumeFile = formData.get("resume");

  if (!(resumeFile instanceof File)) {
    return NextResponse.json(
      { error: "Please attach your resume (PDF)." },
      { status: 400 }
    );
  }

  if (!ALLOWED_RESUME_MIMES.has(resumeFile.type)) {
    return NextResponse.json(
      { error: "Only PDF resumes are accepted." },
      { status: 400 }
    );
  }

  if (resumeFile.size <= 0 || resumeFile.size > MEDIA_LIMITS.RESUME_MAX_BYTES) {
    return NextResponse.json(
      { error: "Resume PDF must be 2 MB or smaller." },
      { status: 400 }
    );
  }

  const resumeBytes = new Uint8Array(await resumeFile.arrayBuffer());
  if (!validateFileMagicBytes(resumeBytes, "application/pdf")) {
    return NextResponse.json(
      { error: "Uploaded file is not a valid PDF document." },
      { status: 400 }
    );
  }

  const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstile.success) {
    return NextResponse.json(
      { error: turnstile.error ?? "Verification failed." },
      { status: 400 }
    );
  }

  if (await checkDuplicateSubmission(`${data.jobId}|${data.email.toLowerCase()}`)) {
    return NextResponse.json(
      { error: "You have already submitted an application for this role recently." },
      { status: 409 }
    );
  }

  const supabase = createPrivilegedSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Application service is temporarily unavailable." },
      { status: 503 }
    );
  }

  // Server-side validation of job status & deadline
  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .select("id, status, application_deadline")
    .eq("id", data.jobId)
    .maybeSingle();

  if (jobError || !job || job.status !== "published") {
    return NextResponse.json(
      { error: "This role is no longer accepting applications." },
      { status: 400 }
    );
  }

  if (
    job.application_deadline &&
    new Date(job.application_deadline).getTime() < Date.now()
  ) {
    return NextResponse.json(
      { error: "The application deadline for this role has passed." },
      { status: 400 }
    );
  }

  const resumePath = generateUniqueStoragePath("resumes", "application/pdf");

  const { error: uploadError } = await supabase.storage
    .from("resumes")
    .upload(resumePath, resumeBytes, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: "Failed to store resume securely. Please try again." },
      { status: 500 }
    );
  }

  const { error: insertError } = await supabase.from("applications").insert({
    job_id: data.jobId,
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
    resume_path: resumePath,
    cover_letter: data.coverLetter || null,
    status: "received",
  });

  if (insertError) {
    // Cleanup orphaned resume file
    await supabase.storage.from("resumes").remove([resumePath]);
    return NextResponse.json(
      { error: "Unable to submit application right now. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Thank you. Your application has been submitted.",
  });
}
