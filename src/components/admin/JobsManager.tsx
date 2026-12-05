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
import { saveJobAction } from "@/lib/actions/admin/operations";
import type { BrandRow, JobRow, JobStatusDb } from "@/types/database.types";

function toLocalDateTimeInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function JobsManager({
  initialJobs,
  brands,
}: {
  initialJobs: JobRow[];
  brands: BrandRow[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    brand_id: string;
    title: string;
    slug: string;
    department: string;
    location: string;
    employment_type: string;
    description: string;
    requirements: string;
    application_deadline: string;
    status: JobStatusDb;
  } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await saveJobAction({
      ...editing,
      brand_id: editing.brand_id || null,
      application_deadline: editing.application_deadline
        ? new Date(editing.application_deadline).toISOString()
        : null,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Job role saved");
    setEditing(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">Careers</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Publish and manage open roles across divisions.
          </p>
        </div>
        <AdminButton
          onClick={() =>
            setEditing({
              brand_id: "",
              title: "",
              slug: "",
              department: "",
              location: "Coimbatore",
              employment_type: "Full-time",
              description: "",
              requirements: "",
              application_deadline: "",
              status: "draft",
            })
          }
        >
          <Plus className="h-4 w-4" />
          Add Job Opening
        </AdminButton>
      </div>

      {editing && (
        <AdminCard className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <AdminLabel>Role Title</AdminLabel>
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
                  placeholder="event-coordinator"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Division (Optional)</AdminLabel>
                <AdminSelect
                  value={editing.brand_id}
                  onChange={(e) => setEditing({ ...editing, brand_id: e.target.value })}
                >
                  <option value="">The LYCK Co. (Corporate)</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </AdminSelect>
              </div>
              <div>
                <AdminLabel>Department</AdminLabel>
                <AdminInput
                  value={editing.department}
                  onChange={(e) => setEditing({ ...editing, department: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Location</AdminLabel>
                <AdminInput
                  required
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                />
              </div>
              <div>
                <AdminLabel>Employment Type</AdminLabel>
                <AdminInput
                  required
                  value={editing.employment_type}
                  onChange={(e) =>
                    setEditing({ ...editing, employment_type: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Application Deadline (Optional)</AdminLabel>
                <AdminInput
                  type="datetime-local"
                  value={editing.application_deadline}
                  onChange={(e) =>
                    setEditing({ ...editing, application_deadline: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Status</AdminLabel>
                <AdminSelect
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as JobStatusDb })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published (Accepting Applications)</option>
                  <option value="closed">Closed</option>
                  <option value="archived">Archived</option>
                </AdminSelect>
              </div>
            </div>

            <div>
              <AdminLabel>Role Description</AdminLabel>
              <AdminTextarea
                rows={4}
                required
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div>
              <AdminLabel>Requirements</AdminLabel>
              <AdminTextarea
                rows={3}
                value={editing.requirements}
                onChange={(e) =>
                  setEditing({ ...editing, requirements: e.target.value })
                }
              />
            </div>

            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Role"}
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
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {initialJobs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                  No job openings created yet.
                </td>
              </tr>
            ) : (
              initialJobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3 font-medium text-black">{job.title}</td>
                  <td className="px-4 py-3 text-neutral-600">{job.location}</td>
                  <td className="px-4 py-3 text-neutral-600">{job.employment_type}</td>
                  <td className="px-4 py-3">
                    <AdminBadge
                      variant={job.status === "published" ? "success" : "neutral"}
                    >
                      {job.status}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AdminButton
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setEditing({
                          id: job.id,
                          brand_id: job.brand_id ?? "",
                          title: job.title,
                          slug: job.slug,
                          department: job.department,
                          location: job.location,
                          employment_type: job.employment_type,
                          description: job.description,
                          requirements: job.requirements,
                          application_deadline: toLocalDateTimeInput(
                            job.application_deadline
                          ),
                          status: job.status,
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
