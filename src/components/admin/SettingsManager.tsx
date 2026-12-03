"use client";

import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  AdminButton,
  AdminCard,
  AdminInput,
  AdminLabel,
  AdminTextarea,
} from "@/components/ui/admin/primitives";
import { saveSiteSettingsAction } from "@/lib/actions/admin/settings";
import type { SiteSettingsRow } from "@/types/database.types";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettingsRow | null;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    company_name: initialSettings?.company_name ?? "The LYCK Co.",
    legal_name: initialSettings?.legal_name ?? "The LYCK Co.",
    tagline: initialSettings?.tagline ?? "Turning Plans Into Experiences.",
    description: initialSettings?.description ?? "",
    primary_phone: initialSettings?.primary_phone ?? "+91 7010377731",
    secondary_phone: initialSettings?.secondary_phone ?? "+91 7010667500",
    email: initialSettings?.email ?? "thelyckco@gmail.com",
    address: initialSettings?.address ?? "",
    instagram_url:
      initialSettings?.instagram_url ?? "https://www.instagram.com/lyck.events/",
    instagram_handle: initialSettings?.instagram_handle ?? "@lyck.events",
    footer_note: initialSettings?.footer_note ?? "The LYCK Co.",
    privacy_notice: initialSettings?.privacy_notice ?? "",
    contact_form_enabled: initialSettings?.contact_form_enabled ?? true,
    show_portfolio: initialSettings?.show_portfolio ?? false,
    show_announcements: initialSettings?.show_announcements ?? true,
    default_seo_title: initialSettings?.default_seo_title ?? "",
    default_seo_description: initialSettings?.default_seo_description ?? "",
    allow_indexing: initialSettings?.allow_indexing ?? false,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await saveSiteSettingsAction(form);
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Website settings updated");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-black">
          Website Settings
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Update official company contact details, Instagram link, privacy notice, and feature toggles.
        </p>
      </div>

      <AdminCard className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <AdminLabel>Company Name</AdminLabel>
              <AdminInput
                required
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              />
            </div>
            <div>
              <AdminLabel>Legal Name</AdminLabel>
              <AdminInput
                required
                value={form.legal_name}
                onChange={(e) => setForm({ ...form, legal_name: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <AdminLabel>Tagline</AdminLabel>
              <AdminInput
                required
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <AdminLabel>Company Description</AdminLabel>
              <AdminTextarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 border-t border-black/10 pt-6 sm:grid-cols-2">
            <div>
              <AdminLabel>Primary Phone</AdminLabel>
              <AdminInput
                value={form.primary_phone}
                onChange={(e) => setForm({ ...form, primary_phone: e.target.value })}
              />
            </div>
            <div>
              <AdminLabel>Secondary Phone</AdminLabel>
              <AdminInput
                value={form.secondary_phone}
                onChange={(e) => setForm({ ...form, secondary_phone: e.target.value })}
              />
            </div>
            <div>
              <AdminLabel>Official Email</AdminLabel>
              <AdminInput
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <AdminLabel>Business Address</AdminLabel>
              <AdminInput
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
            <div>
              <AdminLabel>Instagram URL</AdminLabel>
              <AdminInput
                type="url"
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              />
            </div>
            <div>
              <AdminLabel>Instagram Handle</AdminLabel>
              <AdminInput
                value={form.instagram_handle}
                onChange={(e) =>
                  setForm({ ...form, instagram_handle: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-black/10 pt-6">
            <div>
              <AdminLabel>Privacy Notice (Displayed on Contact & Application Forms)</AdminLabel>
              <AdminTextarea
                rows={3}
                value={form.privacy_notice}
                onChange={(e) => setForm({ ...form, privacy_notice: e.target.value })}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <AdminLabel>Default SEO Title</AdminLabel>
                <AdminInput
                  value={form.default_seo_title}
                  onChange={(e) =>
                    setForm({ ...form, default_seo_title: e.target.value })
                  }
                />
              </div>
              <div>
                <AdminLabel>Footer Note</AdminLabel>
                <AdminInput
                  value={form.footer_note}
                  onChange={(e) => setForm({ ...form, footer_note: e.target.value })}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2 text-sm text-neutral-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.contact_form_enabled}
                  onChange={(e) =>
                    setForm({ ...form, contact_form_enabled: e.target.checked })
                  }
                />
                Enable Contact Form
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.show_announcements}
                  onChange={(e) =>
                    setForm({ ...form, show_announcements: e.target.checked })
                  }
                />
                Show Announcements
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.show_portfolio}
                  onChange={(e) =>
                    setForm({ ...form, show_portfolio: e.target.checked })
                  }
                />
                Show Portfolio
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.allow_indexing}
                  onChange={(e) =>
                    setForm({ ...form, allow_indexing: e.target.checked })
                  }
                />
                Allow Search Engine Indexing
              </label>
            </div>
          </div>

          <div className="pt-2">
            <AdminButton type="submit" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Website Settings"}
            </AdminButton>
          </div>
        </form>
      </AdminCard>
    </div>
  );
}
