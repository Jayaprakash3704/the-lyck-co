"use client";

import { Edit2, Plus } from "lucide-react";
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
import { saveAnnouncementAction } from "@/lib/actions/admin/content";
import type {
  AnnouncementRow,
  AnnouncementStatusDb,
  BrandRow,
} from "@/types/database.types";

function toLocalDateTimeInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function AnnouncementsManager({
  initialAnnouncements,
  brands,
}: {
  initialAnnouncements: AnnouncementRow[];
  brands: BrandRow[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    brand_id: string;
    title: string;
    summary: string;
    cta_label: string;
    cta_url: string;
    starts_at: string;
    expires_at: string;
    status: AnnouncementStatusDb;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveAnnouncementAction({
      ...editing,
      brand_id: editing.brand_id || null,
      cta_label: editing.cta_label || null,
      cta_url: editing.cta_url || null,
      starts_at: editing.starts_at ? new Date(editing.starts_at).toISOString() : null,
      expires_at: editing.expires_at ? new Date(editing.expires_at).toISOString() : null,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Announcement saved");
    setEditing(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            Announcements
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Publish company-wide or division-specific announcements with expiry dates.
          </p>
        </div>
        <AdminButton
          onClick={() =>
            setEditing({
              brand_id: "",
              title: "",
              summary: "",
              cta_label: "",
              cta_url: "",
              starts_at: "",
              expires_at: "",
              status: "draft",
            })
          }
        >
          <Plus className="h-4 w-4" />
          Add Announcement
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
                <AdminLabel>Division (Optional)</AdminLabel>
                <AdminSelect
                  value={editing.brand_id}
                  onChange={(e) => setEditing({ ...editing, brand_id: e.target.value })}
                >
                  <option value="">Company-wide</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Status</AdminLabel>
                <AdminSelect
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as AnnouncementStatusDb })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </AdminSelect>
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
                <AdminLabel>Expires At (Optional)</AdminLabel>
                <AdminInput
                  type="datetime-local"
                  value={editing.expires_at}
                  onChange={(e) => setEditing({ ...editing, expires_at: e.target.value })}
                />
              </div>
            </div>

            <div>
              <AdminLabel>Summary</AdminLabel>
              <AdminTextarea
                rows={3}
                required
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Announcement"}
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
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {initialAnnouncements.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-neutral-500">
                  No announcements created yet.
                </td>
              </tr>
            ) : (
              initialAnnouncements.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-medium text-black">{a.title}</td>
                  <td className="px-4 py-3">
                    <AdminBadge variant={a.status === "published" ? "success" : "neutral"}>
                      {a.status}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AdminButton
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setEditing({
                          id: a.id,
                          brand_id: a.brand_id ?? "",
                          title: a.title,
                          summary: a.summary,
                          cta_label: a.cta_label ?? "",
                          cta_url: a.cta_url ?? "",
                          starts_at: toLocalDateTimeInput(a.starts_at),
                          expires_at: toLocalDateTimeInput(a.expires_at),
                          status: a.status,
                        })
                      }
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </AdminButton>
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
