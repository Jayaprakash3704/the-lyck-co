"use client";

import { Plus } from "lucide-react";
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
} from "@/components/ui/admin/primitives";
import {
  addAdminProfileAction,
  updateAdminProfileAction,
} from "@/lib/actions/admin/settings";
import type { AdminProfileRow, AdminRole } from "@/types/database.types";

export function UsersManager({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: AdminProfileRow[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<AdminRole>("editor");
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await addAdminProfileAction(userId, email, fullName, role);
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Administrator added");
    setAdding(false);
    setUserId("");
    setEmail("");
    setFullName("");
    router.refresh();
  }

  async function handleToggle(u: AdminProfileRow, nextRole: AdminRole, nextActive: boolean) {
    const res = await updateAdminProfileAction(u.id, nextRole, nextActive);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Administrator permissions updated");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-black">
            Admin Management
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Assign or deactivate administrators. Create the Auth user in Supabase Dashboard first, then link their User UID here.
          </p>
        </div>
        <AdminButton onClick={() => setAdding((v) => !v)}>
          <Plus className="h-4 w-4" />
          Link Admin User
        </AdminButton>
      </div>

      {adding && (
        <AdminCard className="p-6">
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel>Supabase Auth User UID</AdminLabel>
                <AdminInput
                  required
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                />
              </div>
              <div>
                <AdminLabel>Email Address</AdminLabel>
                <AdminInput
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <AdminLabel>Full Name</AdminLabel>
                <AdminInput
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <AdminLabel>Role</AdminLabel>
                <AdminSelect
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                >
                  <option value="editor">Editor (Content Only)</option>
                  <option value="super_admin">Super Admin (Full Access)</option>
                </AdminSelect>
              </div>
            </div>
            <div className="flex gap-2">
              <AdminButton type="submit" disabled={saving}>
                {saving ? "Saving..." : "Assign Role"}
              </AdminButton>
              <AdminButton type="button" variant="outline" onClick={() => setAdding(false)}>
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
              <th className="px-4 py-3">Administrator</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {initialUsers.map((u) => {
              const isSelf = u.id === currentAdminId;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-black">
                      {u.full_name} {isSelf && "(You)"}
                    </p>
                    <p className="text-xs text-neutral-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <AdminBadge variant={u.role === "super_admin" ? "burgundy" : "neutral"}>
                      {u.role}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3">
                    <AdminBadge variant={u.is_active ? "success" : "danger"}>
                      {u.is_active ? "Active" : "Deactivated"}
                    </AdminBadge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!isSelf && (
                      <div className="inline-flex gap-2">
                        <AdminButton
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleToggle(
                              u,
                              u.role === "super_admin" ? "editor" : "super_admin",
                              u.is_active
                            )
                          }
                        >
                          Switch to {u.role === "super_admin" ? "Editor" : "Super Admin"}
                        </AdminButton>
                        <AdminButton
                          size="sm"
                          variant={u.is_active ? "danger" : "secondary"}
                          onClick={() => handleToggle(u, u.role, !u.is_active)}
                        >
                          {u.is_active ? "Deactivate" : "Reactivate"}
                        </AdminButton>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
