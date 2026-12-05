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
  revalidatePath("/");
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
    map_url: payload.map_url || null,
  };

  const result = id
    ? await admin.supabase.from("events").update(cleanPayload).eq("id", id)
    : await admin.supabase.from("events").insert(cleanPayload);

  if (result.error) return { error: result.error.message };

  updateTag(CACHE_TAGS.events);
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/brands/events");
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
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/brands/events");
  revalidatePath("/sitemap.xml");
  return { success: true };
}

function containsUnsafeMarkup(value: unknown): boolean {
  if (typeof value === "string") {
    return /<\s*script|javascript:|on\w+\s*=/i.test(value);
  }
  if (Array.isArray(value)) {
    return value.some(containsUnsafeMarkup);
  }
  if (value && typeof value === "object") {
    return Object.values(value).some(containsUnsafeMarkup);
  }
  return false;
}

export async function savePageDraftAction(
  id: string,
  draftContent: Record<string, unknown>,
  publishNow: boolean
) {
  const admin = await requireAdminAction("content:manage");

  if (!draftContent || typeof draftContent !== "object" || Array.isArray(draftContent)) {
    return { error: "Invalid page content structure." };
  }
  if (containsUnsafeMarkup(draftContent)) {
    return { error: "Executable HTML or script content is not permitted." };
  }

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
    event_id: payload.event_id || null,
  };

  const result = id
    ? await admin.supabase.from("banners").update(cleanPayload).eq("id", id)
    : await admin.supabase.from("banners").insert(cleanPayload);

  if (result.error) {
    if (
      /event_id|display_frequency|banners_placement_check|chk_banners_placement/i.test(
        result.error.message
      )
    ) {
      return {
        error:
          "Event popup schema is not applied yet. Please run supabase/migrations/0004_event_promo_popup.sql in Supabase SQL Editor.",
      };
    }
    return { error: result.error.message };
  }
  updateTag(CACHE_TAGS.banners);
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/admin/banners");
  return { success: true };
}

export async function deleteBannerAction(id: string) {
  const admin = await requireAdminAction("banners:manage");
  const { error } = await admin.supabase.from("banners").delete().eq("id", id);
  if (error) return { error: error.message };
  updateTag(CACHE_TAGS.banners);
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/admin/banners");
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
  revalidatePath("/brands/events");
  return { success: true };
}
