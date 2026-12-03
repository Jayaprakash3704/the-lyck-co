"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminAction } from "@/lib/auth/require-admin";
import { CACHE_TAGS } from "@/lib/content/cache-tags";
import { jobSchema } from "@/lib/validation/schemas";
import type { ApplicationStatusDb, EnquiryStatusDb } from "@/types/database.types";

export async function updateEnquiryAction(
  id: string,
  status: EnquiryStatusDb,
  internalNotes: string
) {
  const admin = await requireAdminAction("enquiries:manage");
  const { error } = await admin.supabase
    .from("enquiries")
    .update({ status, internal_notes: internalNotes })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/admin/enquiries");
  return { success: true };
}

export async function saveJobAction(input: unknown) {
  const admin = await requireAdminAction("jobs:manage");
  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid job data." };
  }

  const { id, ...payload } = parsed.data;
  const cleanPayload = {
    ...payload,
    brand_id: payload.brand_id || null,
    application_deadline: payload.application_deadline || null,
  };

  const result = id
    ? await admin.supabase.from("jobs").update(cleanPayload).eq("id", id)
    : await admin.supabase.from("jobs").insert(cleanPayload);

  if (result.error) return { error: result.error.message };
  updateTag(CACHE_TAGS.jobs);
  revalidatePath("/careers");
  return { success: true };
}

export async function updateApplicationAction(
  id: string,
  status: ApplicationStatusDb,
  internalNotes: string
) {
  const admin = await requireAdminAction("applications:manage");
  const { error } = await admin.supabase
    .from("applications")
    .update({ status, internal_notes: internalNotes })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/admin/applications");
  return { success: true };
}

export async function getSignedResumeUrlAction(resumePath: string) {
  const admin = await requireAdminAction("applications:manage");

  const { data, error } = await admin.supabase.storage
    .from("resumes")
    .createSignedUrl(resumePath, 120);

  if (error || !data?.signedUrl) {
    return { error: error?.message ?? "Could not generate resume link." };
  }

  return { signedUrl: data.signedUrl };
}
