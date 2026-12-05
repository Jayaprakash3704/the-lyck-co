import { NextResponse, type NextRequest } from "next/server";
import {
  checkDuplicateSubmission,
  checkRateLimit,
  getClientIp,
  isSameOriginRequest,
} from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { createPrivilegedSupabaseClient } from "@/lib/supabase/privileged";
import { enquirySubmissionSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 32_768) {
    return NextResponse.json(
      { error: "Request payload too large." },
      { status: 413 }
    );
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`enquiries:${ip}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const supabase = createPrivilegedSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Enquiry service is temporarily unavailable." },
      { status: 503 }
    );
  }

  const { data: settingsRow } = await supabase
    .from("site_settings")
    .select("contact_form_enabled")
    .eq("singleton_key", "default")
    .maybeSingle();

  if (settingsRow && settingsRow.contact_form_enabled === false) {
    return NextResponse.json(
      { error: "Online enquiry submissions are currently paused." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquirySubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid form input." },
      { status: 400 }
    );
  }

  const data = parsed.data;

  const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstile.success) {
    return NextResponse.json(
      { error: turnstile.error ?? "Verification failed." },
      { status: 400 }
    );
  }

  if (
    await checkDuplicateSubmission(
      `${data.email.toLowerCase()}|${data.message.slice(0, 120)}`
    )
  ) {
    return NextResponse.json(
      { error: "Duplicate enquiry detected. We have already received your message." },
      { status: 409 }
    );
  }

  let brandId: string | null = null;
  let serviceId: string | null = null;
  let subject = data.subject?.trim() || "Website Enquiry";

  if (data.interest?.startsWith("division:")) {
    const slug = data.interest.replace("division:", "");
    const { data: brand } = await supabase
      .from("brands")
      .select("id, name")
      .eq("slug", slug)
      .maybeSingle();
    if (brand) {
      brandId = brand.id;
      if (!data.subject) subject = `Enquiry: ${brand.name}`;
    }
  } else if (data.interest?.startsWith("service:")) {
    const slug = data.interest.replace("service:", "");
    const { data: service } = await supabase
      .from("services")
      .select("id, brand_id, title")
      .eq("slug", slug)
      .maybeSingle();
    if (service) {
      serviceId = service.id;
      brandId = service.brand_id;
      if (!data.subject) subject = `Service Enquiry: ${service.title}`;
    }
  }

  const { error } = await supabase.from("enquiries").insert({
    full_name: data.fullName,
    email: data.email,
    phone: data.phone || null,
    brand_id: brandId,
    service_id: serviceId,
    subject,
    message: data.message,
    status: "new",
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to save your enquiry right now. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Thank you. Your enquiry has been received by The LYCK Co.",
  });
}
