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
import { deleteBrandAction, saveBrandAction } from "@/lib/actions/admin/content";
import type { BrandRow, BrandStatusDb } from "@/types/database.types";

const EMPTY_BRAND = {
  id: undefined as string | undefined,
  name: "",
  slug: "",
  short_label: "",
  tagline: "",
  short_description: "",
  description: "",
  extended_description: "",
  logo_url: "",
  cover_image_url: "",
  status: "draft" as BrandStatusDb,
  status_label: "Draft",
  cta_label: "View Division",
  external_url: "",
  display_order: 0,
  seo_title: "",
  seo_description: "",
  no_index: false,
};

export function BrandsManager({ initialBrands }: { initialBrands: BrandRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<typeof EMPTY_BRAND | null>(null);
  const [saving, setSaving] = useState(false);

  function startEdit(b: BrandRow) {
    setEditing({
      id: b.id,
      name: b.name,
      slug: b.slug,
      short_label: b.short_label,
      tagline: b.tagline ?? "",
      short_description: b.short_description,
      description: b.description,
      extended_description: b.extended_description ?? "",
      logo_url: b.logo_url ?? "",
      cover_image_url: b.cover_image_url ?? "",
      status: b.status,
      status_label: b.status_label,
      cta_label: b.cta_label,
      external_url: b.external_url ?? "",
      display_order: b.display_order,
      seo_title: b.seo_title ?? "",
      seo_description: b.seo_description ?? "",
      no_index: b.no_index,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveBrandAction({
      ...editing,
      tagline: editing.tagline || null,
      extended_description: editing.extended_description || null,
      logo_url: editing.logo_url || null,
      cover_image_url: editing.cover_image_url || null,
      external_url: editing.external_url || null,
      seo_title: editing.seo_title || null,
      seo_description: editing.seo_description || null,
    });
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Division saved");
    setEditing(null);
    router.refresh();
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Delete division "${name}"? Related services and events will also be removed.`)) {
      return;
    }
    const res = await deleteBrandAction(id);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Division deleted");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            Business Divisions
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage LYCK Events, LYCK Digital, LYCK Media, and future divisions.
          </p>
        </div>
        <AdminButton onClick={() => setEditing({ ...EMPTY_BRAND })}>
          <Plus className="h-4 w-4" />
          Add Division
        </AdminButton>
      </div>

      {editing && (
        <AdminCard className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="font-heading text-lg font-semibold text-black">
              {editing.id ? `Edit ${editing.name}` : "New Business Division"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <AdminLabel>Division Name</AdminLabel>
                <AdminInput
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Slug</AdminLabel>
                <AdminInput
                  required
                  placeholder="events"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Short Label</AdminLabel>
                <AdminInput
                  required
                  placeholder="Events"
                  value={editing.short_label}
                  onChange={(e) => setEditing({ ...editing, short_label: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Publication Status</AdminLabel>
                <AdminSelect
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as BrandStatusDb })
                  }
                >
                  <option value="draft">Draft (Hidden)</option>
                  <option value="coming_soon">Coming Soon</option>
                  <option value="published">Published</option>
                  <option value="external">External Redirect</option>
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Status Badge Label</AdminLabel>
                <AdminInput
                  required
                  value={editing.status_label}
                  onChange={(e) => setEditing({ ...editing, status_label: e.target.value })}
                />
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
                  required
                  value={editing.cta_label}
                  onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>External HTTPS URL (if External)</AdminLabel>
                <AdminInput
                  type="url"
                  placeholder="https://..."
                  value={editing.external_url}
                  onChange={(e) => setEditing({ ...editing, external_url: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Cover Image URL</AdminLabel>
                <AdminInput
                  placeholder="https://... or /..."
                  value={editing.cover_image_url}
                  onChange={(e) => setEditing({ ...editing, cover_image_url: e.target.value })}
                />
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
                rows={3}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div>
              <AdminLabel>Extended Description (Published View)</AdminLabel>
              <AdminTextarea
                rows={3}
                value={editing.extended_description}
                onChange={(e) =>
                  setEditing({ ...editing, extended_description: e.target.value })
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel>SEO Title</AdminLabel>
                <AdminInput
                  value={editing.seo_title}
                  onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>SEO Description</AdminLabel>
                <AdminInput
                  value={editing.seo_description}
                  onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={editing.no_index}
                onChange={(e) => setEditing({ ...editing, no_index: e.target.checked })}
              />
              Set noindex for search engines
            </label>

            <div className="flex gap-2 pt-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Division"}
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
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Division</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {initialBrands.map((brand) => (
                <tr key={brand.id} className="hover:bg-neutral-50/70">
                  <td className="px-4 py-3 text-neutral-500">{brand.display_order}</td>
                  <td className="px-4 py-3 font-medium text-black">{brand.name}</td>
                  <td className="px-4 py-3 text-neutral-600">/brands/{brand.slug}</td>
                  <td className="px-4 py-3">
                    <AdminBadge
                      variant={
                        brand.status === "published"
                          ? "success"
                          : brand.status === "coming_soon"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {brand.status}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <AdminButton
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(brand)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </AdminButton>
                      <AdminButton
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(brand.id, brand.name)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
