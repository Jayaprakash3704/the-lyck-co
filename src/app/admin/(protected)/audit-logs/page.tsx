import { AdminBadge, AdminCard } from "@/components/ui/admin/primitives";
import { requireAdminPage } from "@/lib/auth/require-admin";
import type { AuditLogRow } from "@/types/database.types";

function formatIST(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(new Date(iso));
}

export const instant = false;

export default async function AdminAuditLogsPage() {
  const admin = await requireAdminPage("audit:view");
  const { data } = await admin.supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const logs = (data ?? []) as AuditLogRow[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-black">Audit Logs</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Database-enforced log of administrative mutations (secrets and PII excluded).
        </p>
      </div>

      <AdminCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/10 bg-neutral-50 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Timestamp (IST)</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">Entity ID</th>
                <th className="px-4 py-3">Admin ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-neutral-600">
                      {formatIST(log.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <AdminBadge variant="burgundy">{log.action}</AdminBadge>
                    </td>
                    <td className="px-4 py-3 font-medium text-black">
                      {log.entity_type}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-500">
                      {log.entity_id ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-500">
                      {log.admin_id ?? "system"}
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
