"use client";

import { FileDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminSelect,
  AdminTextarea,
} from "@/components/ui/admin/primitives";
import {
  getSignedResumeUrlAction,
  updateApplicationAction,
} from "@/lib/actions/admin/operations";
import type {
  ApplicationRow,
  ApplicationStatusDb,
  JobRow,
} from "@/types/database.types";

export function ApplicationsManager({
  initialApplications,
  jobs,
}: {
  initialApplications: ApplicationRow[];
  jobs: JobRow[];
}) {
  const router = useRouter();
  const [jobFilter, setJobFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<ApplicationRow | null>(null);
  const [status, setStatus] = useState<ApplicationStatusDb>("received");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const jobMap = useMemo(() => new Map(jobs.map((j) => [j.id, j.title])), [jobs]);

  const filtered = useMemo(() => {
    return initialApplications.filter((a) => {
      const mJob = jobFilter === "all" || a.job_id === jobFilter;
      const mStatus = statusFilter === "all" || a.status === statusFilter;
      return mJob && mStatus;
    });
  }, [initialApplications, jobFilter, statusFilter]);

  async function handleDownloadResume(resumePath: string) {
    const res = await getSignedResumeUrlAction(resumePath);
    if (res.error || !res.signedUrl) {
      toast.error(res.error ?? "Failed to generate resume download link");
      return;
    }
    window.open(res.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await updateApplicationAction(selected.id, status, notes);
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Application updated");
    setSelected(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-black">
          Job Applications
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Review candidates and access temporary signed PDF resume links.
        </p>
      </div>

      <AdminCard className="p-4">
        <div className="flex flex-wrap gap-3">
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="rounded-md border border-black/15 bg-white px-3 py-1.5 text-sm"
          >
            <option value="all">All Roles</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-black/15 bg-white px-3 py-1.5 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="received">Received</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interviewing">Interviewing</option>
            <option value="selected">Selected</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </AdminCard>

      {selected && (
        <AdminCard className="p-6">
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <h2 className="font-heading text-lg font-semibold text-black">
                  {selected.full_name}
                </h2>
                <p className="text-sm text-neutral-600">
                  {selected.email} · {selected.phone}
                </p>
                <p className="text-xs text-neutral-500">
                  Role: {jobMap.get(selected.job_id) ?? "Unknown"}
                </p>
              </div>
              <AdminButton
                type="button"
                variant="secondary"
                onClick={() => handleDownloadResume(selected.resume_path)}
              >
                <FileDown className="h-4 w-4" />
                Download Resume (PDF)
              </AdminButton>
            </div>

            {selected.cover_letter && (
              <div className="rounded-md bg-neutral-50 p-4 text-sm text-neutral-800 whitespace-pre-wrap">
                {selected.cover_letter}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Status
                </label>
                <AdminSelect
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ApplicationStatusDb)}
                >
                  <option value="received">Received</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="interviewing">Interviewing</option>
                  <option value="selected">Selected</option>
                  <option value="rejected">Rejected</option>
                  <option value="archived">Archived</option>
                </AdminSelect>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Internal Notes
                </label>
                <AdminTextarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Update Application"}
              </AdminButton>
              <AdminButton type="button" variant="outline" onClick={() => setSelected(null)}>
                Close
              </AdminButton>
            </div>
          </form>
        </AdminCard>
      )}

      <AdminCard className="overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-black/10 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-neutral-500">
                  No applications received yet.
                </td>
              </tr>
            ) : (
              filtered.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-black">{app.full_name}</p>
                    <p className="text-xs text-neutral-500">{app.email}</p>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {jobMap.get(app.job_id) ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <AdminBadge variant="burgundy">{app.status}</AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AdminButton
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelected(app);
                        setStatus(app.status);
                        setNotes(app.internal_notes ?? "");
                      }}
                    >
                      Review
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
