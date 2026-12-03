"use client";

import { Download, Search } from "lucide-react";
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
import { updateEnquiryAction } from "@/lib/actions/admin/operations";
import type { EnquiryRow, EnquiryStatusDb } from "@/types/database.types";

function sanitizeCsvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  const needsPrefix = /^[=+\-@\t\r]/.test(str);
  const safe = needsPrefix ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatIST(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function EnquiriesManager({
  initialEnquiries,
}: {
  initialEnquiries: EnquiryRow[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [status, setStatus] = useState<EnquiryStatusDb>("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialEnquiries.filter((e) => {
      const matchStatus = statusFilter === "all" || e.status === statusFilter;
      const matchSearch =
        !q ||
        e.full_name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [initialEnquiries, search, statusFilter]);

  function openEnquiry(item: EnquiryRow) {
    setSelected(item);
    setStatus(item.status);
    setNotes(item.internal_notes ?? "");
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const res = await updateEnquiryAction(selected.id, status, notes);
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Enquiry updated");
    setSelected(null);
    router.refresh();
  }

  function exportCsv() {
    const headers = [
      "ID",
      "Full Name",
      "Email",
      "Phone",
      "Subject",
      "Message",
      "Status",
      "Created At",
    ];
    const rows = filtered.map((e) =>
      [
        e.id,
        e.full_name,
        e.email,
        e.phone ?? "",
        e.subject,
        e.message,
        e.status,
        e.created_at,
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );
    const csv = [headers.map(sanitizeCsvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lyck-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            Customer Enquiries
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Review, track, and export verified customer enquiries.
          </p>
        </div>
        <AdminButton variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="h-4 w-4" />
          Export CSV
        </AdminButton>
      </div>

      <AdminCard className="p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="search"
              placeholder="Search name, email, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-black/15 py-1.5 pl-9 pr-3 text-sm focus:border-[#460C27] focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-black/15 bg-white px-3 py-1.5 text-sm focus:border-[#460C27] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </AdminCard>

      {selected && (
        <AdminCard className="p-6">
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <h2 className="font-heading text-lg font-semibold text-black">
                  {selected.full_name}
                </h2>
                <p className="text-sm text-neutral-600">
                  {selected.email} {selected.phone ? `· ${selected.phone}` : ""}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Received {formatIST(selected.created_at)}
                </p>
              </div>
              <AdminBadge variant="burgundy">{selected.subject}</AdminBadge>
            </div>

            <div className="rounded-md bg-neutral-50 p-4 text-sm text-neutral-800 whitespace-pre-wrap">
              {selected.message}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  Status
                </label>
                <AdminSelect
                  value={status}
                  onChange={(e) => setStatus(e.target.value as EnquiryStatusDb)}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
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
                  placeholder="Private admin notes..."
                />
              </div>
            </div>

            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Update Enquiry"}
              </AdminButton>
              <AdminButton
                type="button"
                variant="outline"
                onClick={() => setSelected(null)}
              >
                Close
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
                <th className="px-4 py-3">Sender</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date (IST)</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-50/70">
                    <td className="px-4 py-3">
                      <p className="font-medium text-black">{item.full_name}</p>
                      <p className="text-xs text-neutral-500">{item.email}</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-700">{item.subject}</td>
                    <td className="px-4 py-3">
                      <AdminBadge
                        variant={
                          item.status === "new"
                            ? "warning"
                            : item.status === "resolved"
                              ? "success"
                              : "neutral"
                        }
                      >
                        {item.status}
                      </AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-neutral-500">
                      {formatIST(item.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <AdminButton
                        size="sm"
                        variant="outline"
                        onClick={() => openEnquiry(item)}
                      >
                        Review
                      </AdminButton>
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
