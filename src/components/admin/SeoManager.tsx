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
import { saveSeoMetadataAction } from "@/lib/actions/admin/settings";
import type { SeoEntityTypeDb, SeoMetadataRow } from "@/types/database.types";

export function SeoManager({ initialRows }: { initialRows: SeoMetadataRow[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    entity_type: SeoEntityTypeDb;
    entity_slug: string;
    meta_title: string;
    meta_description: string;
    og_title: string;
    og_image: string;
    canonical_override: string;
    no_index: boolean;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveSeoMetadataAction({
      ...editing,
      meta_title: editing.meta_title || null,
      meta_description: editing.meta_description || null,
      og_title: editing.og_title || null,
      og_image: editing.og_image || null,
      canonical_override: editing.canonical_override || null,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("SEO metadata saved");
    setEditing(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            SEO Management
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Configure meta titles, descriptions, Open Graph images, and indexing rules.
          </p>
        </div>
        <AdminButton
          onClick={() =>
            setEditing({
              entity_type: "page",
              entity_slug: "",
              meta_title: "",
              meta_description: "",
              og_title: "",
              og_image: "",
              canonical_override: "",
              no_index: false,
            })
          }
        >
          <Plus className="h-4 w-4" />
          Add SEO Rule
        </AdminButton>
      </div>

      {editing && (
        <AdminCard className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel>Entity Type</AdminLabel>
                <AdminSelect
                  value={editing.entity_type}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      entity_type: e.target.value as SeoEntityTypeDb,
                    })
                  }
                >
                  <option value="page">Page</option>
                  <option value="brand">Division</option>
                  <option value="event">Event</option>
                  <option value="service">Service</option>
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Entity Slug</AdminLabel>
                <AdminInput
                  required
                  placeholder="home, about, events..."
                  value={editing.entity_slug}
                  onChange={(e) =>
                    setEditing({ ...editing, entity_slug: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Meta Title</AdminLabel>
                <AdminInput
                  value={editing.meta_title}
                  onChange={(e) =>
                    setEditing({ ...editing, meta_title: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Open Graph Title</AdminLabel>
                <AdminInput
                  value={editing.og_title}
                  onChange={(e) =>
                    setEditing({ ...editing, og_title: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Open Graph Image URL</AdminLabel>
                <AdminInput
                  value={editing.og_image}
                  onChange={(e) =>
                    setEditing({ ...editing, og_image: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Canonical Override (HTTPS only, optional)</AdminLabel>
                <AdminInput
                  type="url"
                  placeholder="https://..."
                  value={editing.canonical_override}
                  onChange={(e) =>
                    setEditing({ ...editing, canonical_override: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <AdminLabel>Meta Description</AdminLabel>
              <AdminTextarea
                rows={2}
                value={editing.meta_description}
                onChange={(e) =>
                  setEditing({ ...editing, meta_description: e.target.value })
                }
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={editing.no_index}
                onChange={(e) =>
                  setEditing({ ...editing, no_index: e.target.checked })
                }
              />
              Set noindex for this route
            </label>

            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save SEO"}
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
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Meta Title</th>
              <th className="px-4 py-3">Indexing</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {initialRows.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-medium text-black">
                  {row.entity_type}:{row.entity_slug}
                </td>
                <td className="px-4 py-3 text-neutral-600">
                  {row.meta_title ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <AdminBadge variant={row.no_index ? "warning" : "success"}>
                    {row.no_index ? "noindex" : "indexable"}
                  </AdminBadge>
                </td>
                <td className="px-4 py-3 text-right">
                  <AdminButton
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setEditing({
                        id: row.id,
                        entity_type: row.entity_type,
                        entity_slug: row.entity_slug,
                        meta_title: row.meta_title ?? "",
                        meta_description: row.meta_description ?? "",
                        og_title: row.og_title ?? "",
                        og_image: row.og_image ?? "",
                        canonical_override: row.canonical_override ?? "",
                        no_index: row.no_index,
                      })
                    }
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </AdminButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
