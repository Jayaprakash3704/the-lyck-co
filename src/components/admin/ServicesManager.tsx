"use client";

import { Archive, Edit2, Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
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
import {
  archiveServiceAction,
  saveServiceAction,
} from "@/lib/actions/admin/content";
import type {
  BrandRow,
  ServiceApprovalStatusDb,
  ServiceRow,
  ServiceStatusDb,
} from "@/types/database.types";

export function ServicesManager({
  initialServices,
  brands,
}: {
  initialServices: ServiceRow[];
  brands: BrandRow[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [saving, setSaving] = useState(false);

  const defaultBrandId = brands[0]?.id ?? "";

  const [editing, setEditing] = useState<{
    id?: string;
    brand_id: string;
    title: string;
    slug: string;
    short_description: string;
    description: string;
    image_url: string;
    display_order: number;
    is_featured: boolean;
    approval_status: ServiceApprovalStatusDb;
    status: ServiceStatusDb;
  } | null>(null);

  const brandMap = useMemo(
    () => new Map(brands.map((b) => [b.id, b.name])),
    [brands]
  );

  const filtered = useMemo(() => {
    return initialServices.filter((s) => {
      const matchesBrand = brandFilter === "all" || s.brand_id === brandFilter;
      const matchesSearch =
        !search.trim() ||
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.slug.toLowerCase().includes(search.toLowerCase());
      return matchesBrand && matchesSearch;
    });
  }, [initialServices, brandFilter, search]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveServiceAction({
      ...editing,
      description: editing.description || null,
      image_url: editing.image_url || null,
    });
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Service saved");
    setEditing(null);
    router.refresh();
  }

  async function handleArchive(id: string, title: string) {
    if (!confirm(`Archive service "${title}"?`)) return;
    const res = await archiveServiceAction(id);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Service archived");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">Services</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Manage services per business division, display order, and approval status.
          </p>
        </div>
        <AdminButton
          onClick={() =>
            setEditing({
              brand_id: defaultBrandId,
              title: "",
              slug: "",
              short_description: "",
              description: "",
              image_url: "",
              display_order: initialServices.length + 1,
              is_featured: false,
              approval_status: "provisional",
              status: "draft",
            })
          }
        >
          <Plus className="h-4 w-4" />
          Add Service
        </AdminButton>
      </div>

      {editing && (
        <AdminCard className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="font-heading text-lg font-semibold text-black">
              {editing.id ? `Edit ${editing.title}` : "New Service"}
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
                <AdminLabel>Service Title</AdminLabel>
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
                  placeholder="corporate-events"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Publication Status</AdminLabel>
                <AdminSelect
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as ServiceStatusDb })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Approval Status</AdminLabel>
                <AdminSelect
                  value={editing.approval_status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      approval_status: e.target.value as ServiceApprovalStatusDb,
                    })
                  }
                >
                  <option value="approved">Approved</option>
                  <option value="provisional">Provisional</option>
                  <option value="future">Future</option>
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
              <AdminLabel>Detailed Scope</AdminLabel>
              <AdminTextarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div>
              <AdminLabel>Image URL (Optional)</AdminLabel>
              <AdminInput
                value={editing.image_url}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
              />
              Featured service
            </label>

            <div className="flex gap-2 pt-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Service"}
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

      <AdminCard className="p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="search"
              placeholder="Search services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-black/15 py-1.5 pl-9 pr-3 text-sm focus:border-[#460C27] focus:outline-none"
            />
          </div>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded-md border border-black/15 bg-white px-3 py-1.5 text-sm focus:border-[#460C27] focus:outline-none"
          >
            <option value="all">All Divisions</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Division</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">
                    No matching services found.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-neutral-50/70">
                    <td className="px-4 py-3 text-neutral-500">{s.display_order}</td>
                    <td className="px-4 py-3 font-medium text-black">{s.title}</td>
                    <td className="px-4 py-3 text-neutral-600">
                      {brandMap.get(s.brand_id) ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <AdminBadge variant="burgundy">{s.approval_status}</AdminBadge>
                    </td>
                    <td className="px-4 py-3">
                      <AdminBadge
                        variant={s.status === "published" ? "success" : "neutral"}
                      >
                        {s.status}
                      </AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <AdminButton
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setEditing({
                              id: s.id,
                              brand_id: s.brand_id,
                              title: s.title,
                              slug: s.slug,
                              short_description: s.short_description,
                              description: s.description ?? "",
                              image_url: s.image_url ?? "",
                              display_order: s.display_order,
                              is_featured: s.is_featured,
                              approval_status: s.approval_status,
                              status: s.status,
                            })
                          }
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </AdminButton>
                        {s.status !== "archived" && (
                          <AdminButton
                            size="sm"
                            variant="ghost"
                            onClick={() => handleArchive(s.id, s.title)}
                            title="Archive service"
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
