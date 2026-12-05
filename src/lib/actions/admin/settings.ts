"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminAction } from "@/lib/auth/require-admin";
import { CACHE_TAGS } from "@/lib/content/cache-tags";
import { seoMetadataSchema, siteSettingsSchema } from "@/lib/validation/schemas";
import type { AdminRole } from "@/types/database.types";

export async function saveSiteSettingsAction(input: unknown) {
  const admin = await requireAdminAction("settings:manage");
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }

  const data = parsed.data;
  const socialLinks = data.instagram_url
    ? [
        {
          platform: "instagram",
          label: data.instagram_handle || "@lyck.events",
          url: data.instagram_url,
        },
      ]
    : [];

  const { error } = await admin.supabase
    .from("site_settings")
    .update({
      ...data,
      instagram_url: data.instagram_url || "",
      social_links: socialLinks,
    })
    .eq("singleton_key", "default");

  if (error) return { error: error.message };

  updateTag(CACHE_TAGS.siteSettings);
  revalidatePath("/", "layout");
  revalidatePath("/contact");
  revalidatePath("/robots.txt");
  return { success: true };
}

export async function saveSeoMetadataAction(input: unknown) {
  const admin = await requireAdminAction("seo:manage");
  const parsed = seoMetadataSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid SEO data." };
  }

  const { id, ...payload } = parsed.data;
  const cleanPayload = {
    ...payload,
    canonical_override: payload.canonical_override || null,
    og_image: payload.og_image || null,
  };

  const result = id
    ? await admin.supabase.from("seo_metadata").update(cleanPayload).eq("id", id)
    : await admin.supabase
        .from("seo_metadata")
        .upsert(cleanPayload, { onConflict: "entity_type,entity_slug" });

  if (result.error) return { error: result.error.message };
  updateTag(CACHE_TAGS.seo);
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function updateAdminProfileAction(
  id: string,
  role: AdminRole,
  isActive: boolean
) {
  const admin = await requireAdminAction("users:manage");

  if (id === admin.userId && (!isActive || role !== "super_admin")) {
    return {
      error: "You cannot deactivate or demote your own active Super Admin account.",
    };
  }

  const { error } = await admin.supabase
    .from("admin_profiles")
    .update({ role, is_active: isActive })
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/admin/users");
  return { success: true };
}

export async function addAdminProfileAction(
  userId: string,
  email: string,
  fullName: string,
  role: AdminRole
) {
  const admin = await requireAdminAction("users:manage");

  if (!/^[0-9a-f-]{36}$/i.test(userId.trim())) {
    return { error: "Please provide a valid Supabase Auth User UID (UUID)." };
  }

  const { error } = await admin.supabase.from("admin_profiles").insert({
    id: userId.trim(),
    email: email.trim(),
    full_name: fullName.trim(),
    role,
    is_active: true,
  });

  if (error) return { error: error.message };
  revalidatePath("/admin/users");
  return { success: true };
}
