"use client";

import { Edit2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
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
import type { BannerPlacementDb, BannerRow } from "@/types/database.types";

export function BannersManager({ initialBanners }: { initialBanners: BannerRow[] }) {
  const router = useRouter();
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">Banners</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Schedule promotional banners across homepage, events, or global top bar.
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
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Placement</AdminLabel>
                <AdminSelect
                  value={editing.placement}
                  onChange={(e) =>
                    setEditing({ ...editing, placement: e.target.value as BannerPlacementDb })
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
                    setEditing({ ...editing, display_order: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <AdminLabel>CTA Label</AdminLabel>
                <AdminInput
                  value={editing.cta_label}
                  onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>CTA URL</AdminLabel>
                <AdminInput
                  placeholder="/events"
                  value={editing.cta_url}
                  onChange={(e) => setEditing({ ...editing, cta_url: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Image URL (Optional)</AdminLabel>
                <AdminInput
                  value={editing.image_url}
                  onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Starts At (Optional)</AdminLabel>
                <AdminInput
                  type="datetime-local"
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
            </div>

            <div>
              <AdminLabel>Description</AdminLabel>
              <AdminTextarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              />
              Active
            </label>

            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Banner"}
              </AdminButton>
              <AdminButton type="button" variant="outline" onClick={() => setEditing(null)}>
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
            {initialBanners.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-neutral-500">
                  No banners configured yet.
                </td>
              </tr>
            ) : (
              initialBanners.map((b) => (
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
                            starts_at: b.starts_at ? b.starts_at.slice(0, 16) : "",
                            ends_at: b.ends_at ? b.ends_at.slice(0, 16) : "",
                            display_order: b.display_order,
                            is_active: b.is_active,
                          })
                        }
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </AdminButton>
                      <AdminButton size="sm" variant="ghost" onClick={() => handleDelete(b.id)}>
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
  );
}
