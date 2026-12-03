"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminAction } from "@/lib/auth/require-admin";
import { CACHE_TAGS } from "@/lib/content/cache-tags";
import {
  announcementSchema,
  bannerSchema,
  brandSchema,
  eventSchema,
  serviceSchema,
} from "@/lib/validation/schemas";

export async function saveBrandAction(input: unknown) {
  const admin = await requireAdminAction("brands:manage");
  const parsed = brandSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid brand data." };
  }

  const { id, ...payload } = parsed.data;
  const result = id
    ? await admin.supabase.from("brands").update(payload).eq("id", id)
    : await admin.supabase.from("brands").insert(payload);

  if (result.error) {
    return { error: result.error.message };
  }

  updateTag(CACHE_TAGS.brands);
  revalidatePath("/");
  revalidatePath(`/brands/${payload.slug}`);
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function deleteBrandAction(id: string) {
  const admin = await requireAdminAction("brands:manage");
  const { error } = await admin.supabase.from("brands").delete().eq("id", id);
  if (error) return { error: error.message };
  updateTag(CACHE_TAGS.brands);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function saveServiceAction(input: unknown) {
  const admin = await requireAdminAction("services:manage");
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid service data." };
  }

  const { id, ...payload } = parsed.data;
  const result = id
    ? await admin.supabase.from("services").update(payload).eq("id", id)
    : await admin.supabase.from("services").insert(payload);

  if (result.error) return { error: result.error.message };

  updateTag(CACHE_TAGS.services);
  revalidatePath("/");
  revalidatePath("/services");
  return { success: true };
}

export async function archiveServiceAction(id: string) {
  const admin = await requireAdminAction("services:manage");
  const { error } = await admin.supabase
    .from("services")
    .update({ status: "archived" })
    .eq("id", id);
  if (error) return { error: error.message };
  updateTag(CACHE_TAGS.services);
  revalidatePath("/services");
  return { success: true };
}

export async function saveEventAction(input: unknown) {
  const admin = await requireAdminAction("events:manage");
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid event data." };
  }

  const { id, ...payload } = parsed.data;
  const cleanPayload = {
    ...payload,
    ends_at: payload.ends_at || null,
    registration_url: payload.registration_url || null,
  };

  const result = id
    ? await admin.supabase.from("events").update(cleanPayload).eq("id", id)
    : await admin.supabase.from("events").insert(cleanPayload);

  if (result.error) return { error: result.error.message };

  updateTag(CACHE_TAGS.events);
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath(`/events/${payload.slug}`);
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function archiveEventAction(id: string) {
  const admin = await requireAdminAction("events:manage");
  const { error } = await admin.supabase
    .from("events")
    .update({ publication_status: "archived" })
    .eq("id", id);
  if (error) return { error: error.message };
  updateTag(CACHE_TAGS.events);
  revalidatePath("/events");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

export async function savePageDraftAction(
  id: string,
  draftContent: Record<string, unknown>,
  publishNow: boolean
) {
  const admin = await requireAdminAction("content:manage");

  const updatePayload = publishNow
    ? {
        content: draftContent,
        draft_content: null,
        status: "published",
        published_at: new Date().toISOString(),
      }
    : {
        draft_content: draftContent,
      };

  const { error } = await admin.supabase
    .from("pages")
    .update(updatePayload)
    .eq("id", id);

  if (error) return { error: error.message };

  if (publishNow) {
    updateTag(CACHE_TAGS.pages);
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/services");
    revalidatePath("/events");
    revalidatePath("/careers");
    revalidatePath("/contact");
  }

  return { success: true };
}

export async function saveBannerAction(input: unknown) {
  const admin = await requireAdminAction("banners:manage");
  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid banner data." };
  }

  const { id, ...payload } = parsed.data;
  const cleanPayload = {
    ...payload,
    starts_at: payload.starts_at || null,
    ends_at: payload.ends_at || null,
  };

  const result = id
    ? await admin.supabase.from("banners").update(cleanPayload).eq("id", id)
    : await admin.supabase.from("banners").insert(cleanPayload);

  if (result.error) return { error: result.error.message };
  updateTag(CACHE_TAGS.banners);
  revalidatePath("/");
  return { success: true };
}

export async function deleteBannerAction(id: string) {
  const admin = await requireAdminAction("banners:manage");
  const { error } = await admin.supabase.from("banners").delete().eq("id", id);
  if (error) return { error: error.message };
  updateTag(CACHE_TAGS.banners);
  revalidatePath("/");
  return { success: true };
}

export async function saveAnnouncementAction(input: unknown) {
  const admin = await requireAdminAction("announcements:manage");
  const parsed = announcementSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid announcement data.",
    };
  }

  const { id, ...payload } = parsed.data;
  const cleanPayload = {
    ...payload,
    brand_id: payload.brand_id || null,
    starts_at: payload.starts_at || null,
    expires_at: payload.expires_at || null,
  };

  const result = id
    ? await admin.supabase
        .from("announcements")
        .update(cleanPayload)
        .eq("id", id)
    : await admin.supabase.from("announcements").insert(cleanPayload);

  if (result.error) return { error: result.error.message };
  updateTag(CACHE_TAGS.announcements);
  revalidatePath("/");
  return { success: true };
}
