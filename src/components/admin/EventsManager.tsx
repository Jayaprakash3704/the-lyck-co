"use client";

import { Archive, Edit2, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminLabel,
  AdminSelect,
  AdminTextarea,
} from "@/components/ui/admin/primitives";
import {
  archiveEventAction,
  saveEventAction,
} from "@/lib/actions/admin/content";
import type {
  BrandRow,
  EventPublicationStatusDb,
  EventRow,
  EventStatusDb,
  MediaRow,
} from "@/types/database.types";

function formatIST(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

function toLocalDateTimeInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function EventsManager({
  initialEvents,
  brands,
  mediaItems = [],
  supabaseUrl = "",
}: {
  initialEvents: EventRow[];
  brands: BrandRow[];
  mediaItems?: MediaRow[];
  supabaseUrl?: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    brand_id: string;
    title: string;
    slug: string;
    short_description: string;
    description: string;
    cover_image_url: string;
    venue: string;
    location: string;
    starts_at: string;
    ends_at: string;
    registration_url: string;
    map_url: string;
    event_status: EventStatusDb;
    publication_status: EventPublicationStatusDb;
    is_featured: boolean;
    seo_title: string;
    seo_description: string;
  } | null>(null);

  const defaultBrandId = brands[0]?.id ?? "";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveEventAction({
      ...editing,
      starts_at: new Date(editing.starts_at).toISOString(),
      ends_at: editing.ends_at ? new Date(editing.ends_at).toISOString() : null,
      cover_image_url: editing.cover_image_url || null,
      registration_url: editing.registration_url || null,
      map_url: editing.map_url || null,
      seo_title: editing.seo_title || null,
      seo_description: editing.seo_description || null,
    });
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Event saved");
    setEditing(null);
    router.refresh();
  }

  async function handleArchive(id: string, title: string) {
    if (!confirm(`Archive event "${title}"?`)) return;
    const res = await archiveEventAction(id);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Event archived");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">Events</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Publish upcoming experiences, dates (Asia/Kolkata), venues, and statuses.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/banners?tab=popup"
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-black/15 bg-white px-4 text-sm font-medium text-black transition-colors hover:bg-neutral-50"
          >
            <Sparkles className="h-4 w-4 text-[#460C27]" />
            Homepage Event Popup
          </Link>
          <AdminButton
            onClick={() =>
              setEditing({
                brand_id: defaultBrandId,
                title: "",
                slug: "",
                short_description: "",
                description: "",
                cover_image_url: "",
                venue: "",
                location: "Coimbatore",
                starts_at: "",
                ends_at: "",
                registration_url: "",
                map_url: "",
                event_status: "upcoming",
                publication_status: "draft",
                is_featured: false,
                seo_title: "",
                seo_description: "",
              })
            }
          >
            <Plus className="h-4 w-4" />
            Add Event
          </AdminButton>
        </div>
      </div>

      {editing && (
        <AdminCard className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="font-heading text-lg font-semibold text-black">
              {editing.id ? `Edit ${editing.title}` : "New Event"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <AdminLabel>Division</AdminLabel>
                <AdminSelect
                  value={editing.brand_id}
                  onChange={(e) => setEditing({ ...editing, brand_id: e.target.value })}
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Event Title</AdminLabel>
                <AdminInput
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Slug</AdminLabel>
                <AdminInput
                  required
                  placeholder="coimbatore-design-showcase"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Venue</AdminLabel>
                <AdminInput
                  value={editing.venue}
                  onChange={(e) => setEditing({ ...editing, venue: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>City / Location</AdminLabel>
                <AdminInput
                  required
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Starts At</AdminLabel>
                <AdminInput
                  type="datetime-local"
                  required
                  value={editing.starts_at}
                  onChange={(e) => setEditing({ ...editing, starts_at: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Ends At (Optional)</AdminLabel>
                <AdminInput
                  type="datetime-local"
                  value={editing.ends_at}
                  onChange={(e) => setEditing({ ...editing, ends_at: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Event Status</AdminLabel>
                <AdminSelect
                  value={editing.event_status}
                  onChange={(e) =>
                    setEditing({ ...editing, event_status: e.target.value as EventStatusDb })
                  }
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="postponed">Postponed</option>
                  <option value="cancelled">Cancelled</option>
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Publication Status</AdminLabel>
                <AdminSelect
                  value={editing.publication_status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      publication_status: e.target.value as EventPublicationStatusDb,
                    })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </AdminSelect>
              </div>
            </div>

            <div className="space-y-4">
              <MediaPickerField
                label="Event Poster / Banner Image (Optional)"
                value={editing.cover_image_url}
                onChange={(nextUrl) =>
                  setEditing({ ...editing, cover_image_url: nextUrl })
                }
                mediaItems={mediaItems}
                supabaseUrl={supabaseUrl}
                altTextHint={editing.title || "Event poster"}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <AdminLabel>External Registration URL (HTTPS)</AdminLabel>
                  <AdminInput
                    type="url"
                    placeholder="https://..."
                    value={editing.registration_url}
                    onChange={(e) =>
                      setEditing({ ...editing, registration_url: e.target.value })
                    }
                  />
                </div>
                <div>
                  <AdminLabel>Google Maps URL (Optional, HTTPS)</AdminLabel>
                  <AdminInput
                    type="url"
                    placeholder="https://maps.google.com/..."
                    value={editing.map_url}
                    onChange={(e) =>
                      setEditing({ ...editing, map_url: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <AdminLabel>Short Description</AdminLabel>
              <AdminTextarea
                rows={2}
                required
                value={editing.short_description}
                onChange={(e) =>
                  setEditing({ ...editing, short_description: e.target.value })
                }
              />
            </div>

            <div>
              <AdminLabel>Full Description</AdminLabel>
              <AdminTextarea
                rows={4}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
              />
              Featured event
            </label>

            <div className="flex gap-2 pt-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Event"}
              </AdminButton>
              <AdminButton
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </AdminButton>
            </div>
          </form>
        </AdminCard>
      )}

      <AdminCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Date (IST)</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Event Status</th>
                <th className="px-4 py-3">Publication</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {initialEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                    No events created yet.
                  </td>
                </tr>
              ) : (
                initialEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-neutral-50/70">
                    <td className="px-4 py-3 font-medium text-black">{ev.title}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatIST(ev.starts_at)}</td>
                    <td className="px-4 py-3 text-neutral-600">{ev.location}</td>
                    <td className="px-4 py-3">
                      <AdminBadge variant="burgundy">{ev.event_status}</AdminBadge>
                    </td>
                    <td className="px-4 py-3">
                      <AdminBadge
                        variant={
                          ev.publication_status === "published" ? "success" : "neutral"
                        }
                      >
                        {ev.publication_status}
                      </AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <AdminButton
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setEditing({
                              id: ev.id,
                              brand_id: ev.brand_id,
                              title: ev.title,
                              slug: ev.slug,
                              short_description: ev.short_description,
                              description: ev.description,
                              cover_image_url: ev.cover_image_url ?? "",
                              venue: ev.venue,
                              location: ev.location,
                              starts_at: toLocalDateTimeInput(ev.starts_at),
                              ends_at: toLocalDateTimeInput(ev.ends_at),
                              registration_url: ev.registration_url ?? "",
                              map_url: ev.map_url ?? "",
                              event_status: ev.event_status,
                              publication_status: ev.publication_status,
                              is_featured: ev.is_featured,
                              seo_title: ev.seo_title ?? "",
                              seo_description: ev.seo_description ?? "",
                            })
                          }
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </AdminButton>
                        {ev.publication_status !== "archived" && (
                          <AdminButton
                            size="sm"
                            variant="ghost"
                            onClick={() => handleArchive(ev.id, ev.title)}
                            title="Archive event"
                          >
                            <Archive className="h-3.5 w-3.5 text-neutral-600" />
                          </AdminButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
