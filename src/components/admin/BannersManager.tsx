"use client";

import { Edit2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { EventPopupManager } from "@/components/admin/EventPopupManager";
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
import { deleteBannerAction, saveBannerAction } from "@/lib/actions/admin/content";
import type {
  BannerPlacementDb,
  BannerRow,
  EventRow,
  MediaRow,
} from "@/types/database.types";

function toLocalDateTimeInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function BannersManager({
  initialBanners,
  events = [],
  mediaItems = [],
  supabaseUrl = "",
  initialTab = "popup",
}: {
  initialBanners: BannerRow[];
  events?: EventRow[];
  mediaItems?: MediaRow[];
  supabaseUrl?: string;
  initialTab?: "popup" | "banners";
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"popup" | "banners">(initialTab);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    title: string;
    description: string;
    image_url: string;
    cta_label: string;
    cta_url: string;
    placement: BannerPlacementDb;
    starts_at: string;
    ends_at: string;
    display_order: number;
    is_active: boolean;
  } | null>(null);

  const popupBanners = initialBanners.filter(
    (b) => b.placement === "homepage_popup"
  );
  const standardBanners = initialBanners.filter(
    (b) => b.placement !== "homepage_popup"
  );

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveBannerAction({
      ...editing,
      description: editing.description || null,
      image_url: editing.image_url || null,
      cta_label: editing.cta_label || null,
      cta_url: editing.cta_url || null,
      starts_at: editing.starts_at ? new Date(editing.starts_at).toISOString() : null,
      ends_at: editing.ends_at ? new Date(editing.ends_at).toISOString() : null,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Banner saved");
    setEditing(null);
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this banner?")) return;
    const res = await deleteBannerAction(id);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Banner deleted");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            Banners &amp; Event Popup
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Configure the homepage promotional event popup and scheduled website banners.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-black/15 bg-white p-1">
          <button
            type="button"
            onClick={() => setActiveTab("popup")}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === "popup"
                ? "bg-[#460C27] text-[#F7E6D6]"
                : "text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            Event Promotional Popup
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("banners")}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === "banners"
                ? "bg-[#460C27] text-[#F7E6D6]"
                : "text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            Scheduled Banners
          </button>
        </div>
      </div>

      {activeTab === "popup" ? (
        <EventPopupManager
          initialPopups={popupBanners}
          events={events}
          mediaItems={mediaItems}
          supabaseUrl={supabaseUrl}
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-xl font-bold text-black">
                Scheduled Banners
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                Schedule promotional banners across homepage hero, events, or global top bar.
              </p>
            </div>
            <AdminButton
              onClick={() =>
                setEditing({
                  title: "",
                  description: "",
                  image_url: "",
                  cta_label: "",
                  cta_url: "",
                  placement: "global_top",
                  starts_at: "",
                  ends_at: "",
                  display_order: 0,
                  is_active: true,
                })
              }
            >
              <Plus className="h-4 w-4" />
              Add Banner
            </AdminButton>
          </div>

          {editing && (
            <AdminCard className="p-6">
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <AdminLabel>Title</AdminLabel>
                    <AdminInput
                      required
                      value={editing.title}
                      onChange={(e) =>
                        setEditing({ ...editing, title: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <AdminLabel>Placement</AdminLabel>
                    <AdminSelect
                      value={editing.placement}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          placement: e.target.value as BannerPlacementDb,
                        })
                      }
                    >
                      <option value="global_top">Global Top Bar</option>
                      <option value="homepage_hero">Homepage Hero</option>
                      <option value="division">Division</option>
                      <option value="events">Events</option>
                    </AdminSelect>
                  </div>
                  <div>
                    <AdminLabel>Display Order</AdminLabel>
                    <AdminInput
                      type="number"
                      value={editing.display_order}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          display_order: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <AdminLabel>CTA Label</AdminLabel>
                    <AdminInput
                      value={editing.cta_label}
                      onChange={(e) =>
                        setEditing({ ...editing, cta_label: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <AdminLabel>CTA URL</AdminLabel>
                    <AdminInput
                      placeholder="/events"
                      value={editing.cta_url}
                      onChange={(e) =>
                        setEditing({ ...editing, cta_url: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <AdminLabel>Starts At (Optional)</AdminLabel>
                    <AdminInput
                      type="datetime-local"
                      value={editing.starts_at}
                      onChange={(e) =>
                        setEditing({ ...editing, starts_at: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <AdminLabel>Ends At (Optional)</AdminLabel>
                    <AdminInput
                      type="datetime-local"
                      value={editing.ends_at}
                      onChange={(e) =>
                        setEditing({ ...editing, ends_at: e.target.value })
                      }
                    />
                  </div>
                </div>

                <MediaPickerField
                  label="Banner Image (Optional)"
                  value={editing.image_url}
                  onChange={(nextUrl) =>
                    setEditing({ ...editing, image_url: nextUrl })
                  }
                  mediaItems={mediaItems}
                  supabaseUrl={supabaseUrl}
                  altTextHint={editing.title || "Banner image"}
                />

                <div>
                  <AdminLabel>Description</AdminLabel>
                  <AdminTextarea
                    rows={2}
                    value={editing.description}
                    onChange={(e) =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-neutral-700">
                  <input
                    type="checkbox"
                    checked={editing.is_active}
                    onChange={(e) =>
                      setEditing({ ...editing, is_active: e.target.checked })
                    }
                  />
                  Active
                </label>

                <div className="flex gap-2">
                  <AdminButton type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save Banner"}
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
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/10 bg-neutral-50 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Placement</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {standardBanners.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-neutral-500">
                      No scheduled banners configured yet.
                    </td>
                  </tr>
                ) : (
                  standardBanners.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-medium text-black">{b.title}</td>
                      <td className="px-4 py-3 text-neutral-600">{b.placement}</td>
                      <td className="px-4 py-3">
                        <AdminBadge variant={b.is_active ? "success" : "neutral"}>
                          {b.is_active ? "Active" : "Inactive"}
                        </AdminBadge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <AdminButton
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setEditing({
                                id: b.id,
                                title: b.title,
                                description: b.description ?? "",
                                image_url: b.image_url ?? "",
                                cta_label: b.cta_label ?? "",
                                cta_url: b.cta_url ?? "",
                                placement: b.placement,
                                starts_at: toLocalDateTimeInput(b.starts_at),
                                ends_at: toLocalDateTimeInput(b.ends_at),
                                display_order: b.display_order,
                                is_active: b.is_active,
                              })
                            }
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit
                          </AdminButton>
                          <AdminButton
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(b.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-600" />
                          </AdminButton>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </AdminCard>
        </div>
      )}
    </div>
  );
}
