"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/auth/require-admin";
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  MEDIA_LIMITS,
  generateUniqueStoragePath,
  validateFileMagicBytes,
} from "@/lib/storage/media";
import type { MediaBucketDb } from "@/types/database.types";

export async function uploadMediaAction(formData: FormData) {
  const admin = await requireAdminAction("media:manage");

  const file = formData.get("file");
  const bucket = (formData.get("bucket") as MediaBucketDb) || "website-media";
  const altText = String(formData.get("altText") ?? "").trim();
  const brandId = String(formData.get("brandId") ?? "").trim() || null;

  if (!(file instanceof File)) {
    return { error: "No file selected." };
  }

  if (bucket !== "website-media" && bucket !== "draft-media") {
    return { error: "Invalid target bucket." };
  }

  const isImage = ALLOWED_IMAGE_MIMES.has(file.type);
  const isVideo = ALLOWED_VIDEO_MIMES.has(file.type);
  if (!isImage && !isVideo) {
    return {
      error:
        "Unsupported file type. Allowed: WebP, AVIF, JPEG, PNG, MP4, WebM.",
    };
  }

  const maxBytes = isVideo
    ? MEDIA_LIMITS.VIDEO_MAX_BYTES
    : MEDIA_LIMITS.BANNER_MAX_BYTES;
  if (file.size > maxBytes) {
    return {
      error: isVideo
        ? "Promotional videos must be 20 MB or smaller. Use an external embed for longer videos."
        : "Images must be 1 MB or smaller (target 500 KB after compression).",
    };
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!validateFileMagicBytes(buffer, file.type)) {
    return {
      error: "File signature does not match its declared MIME type.",
    };
  }

  const storagePath = generateUniqueStoragePath("uploads", file.type);

  const { error: uploadError } = await admin.supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  const { error: dbError } = await admin.supabase.from("media").insert({
    brand_id: brandId,
    file_name: file.name,
    storage_bucket: bucket,
    storage_path: storagePath,
    mime_type: file.type,
    file_size: file.size,
    alt_text: altText || file.name,
    uploaded_by: admin.userId,
  });

  if (dbError) {
    await admin.supabase.storage.from(bucket).remove([storagePath]);
    return { error: dbError.message };
  }

  revalidatePath("/admin/media");
  return { success: true, storagePath };
}

export async function updateMediaAltTextAction(id: string, altText: string) {
  const admin = await requireAdminAction("media:manage");
  const { error } = await admin.supabase
    .from("media")
    .update({ alt_text: altText.trim() })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/admin/media");
  return { success: true };
}

export async function deleteMediaAction(
  id: string,
  bucket: MediaBucketDb,
  storagePath: string
) {
  const admin = await requireAdminAction("media:manage");

  // Check if referenced by active brands, services, events, or banners without PostgREST filter interpolation
  const publicUrlSuffix = `/${storagePath}`;
  const [brandsRes, servicesRes, eventsRes, bannersRes] = await Promise.all([
    admin.supabase.from("brands").select("id, logo_url, cover_image_url"),
    admin.supabase.from("services").select("id, image_url"),
    admin.supabase.from("events").select("id, cover_image_url"),
    admin.supabase.from("banners").select("id, image_url"),
  ]);

  const isReferenced =
    (brandsRes.data ?? []).some(
      (b) =>
        b.logo_url?.includes(publicUrlSuffix) ||
        b.cover_image_url?.includes(publicUrlSuffix)
    ) ||
    (servicesRes.data ?? []).some((s) => s.image_url?.includes(publicUrlSuffix)) ||
    (eventsRes.data ?? []).some((e) => e.cover_image_url?.includes(publicUrlSuffix)) ||
    (bannersRes.data ?? []).some((b) => b.image_url?.includes(publicUrlSuffix));

  if (isReferenced) {
    return {
      error:
        "This file is currently referenced by active website content. Unlink it before deleting.",
    };
  }

  const { error: storageError } = await admin.supabase.storage
    .from(bucket)
    .remove([storagePath]);

  if (storageError) return { error: storageError.message };

  const { error: dbError } = await admin.supabase
    .from("media")
    .delete()
    .eq("id", id);

  if (dbError) return { error: dbError.message };

  revalidatePath("/admin/media");
  return { success: true };
}

export async function getDraftMediaSignedUrlAction(storagePath: string) {
  const admin = await requireAdminAction("media:manage");
  const { data, error } = await admin.supabase.storage
    .from("draft-media")
    .createSignedUrl(storagePath, 120);

  if (error || !data?.signedUrl) {
    return { error: error?.message ?? "Failed to generate signed URL." };
  }
  return { signedUrl: data.signedUrl };
}
