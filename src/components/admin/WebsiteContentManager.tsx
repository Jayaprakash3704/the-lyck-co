"use client";

import { CheckCircle2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminInput,
  AdminLabel,
  AdminTextarea,
} from "@/components/ui/admin/primitives";
import { savePageDraftAction } from "@/lib/actions/admin/content";
import type { PageRow } from "@/types/database.types";

type JsonObject = Record<string, unknown>;

function renderStructuredFields(
  obj: JsonObject,
  onChange: (updated: JsonObject) => void,
  prefix = ""
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];

  for (const [key, value] of Object.entries(obj)) {
    const label = prefix ? `${prefix} › ${key}` : key;

    if (typeof value === "string") {
      const isLong = value.length > 80;
      nodes.push(
        <div key={label}>
          <AdminLabel>{label}</AdminLabel>
          {isLong ? (
            <AdminTextarea
              rows={3}
              value={value}
              onChange={(e) => onChange({ ...obj, [key]: e.target.value })}
            />
          ) : (
            <AdminInput
              value={value}
              onChange={(e) => onChange({ ...obj, [key]: e.target.value })}
            />
          )}
        </div>
      );
    } else if (Array.isArray(value)) {
      if (value.every((v) => typeof v === "string")) {
        nodes.push(
          <div key={label} className="space-y-2">
            <AdminLabel>{label}</AdminLabel>
            {(value as string[]).map((item, idx) => (
              <AdminTextarea
                key={`${label}-${idx}`}
                rows={2}
                value={item}
                onChange={(e) => {
                  const next = [...value];
                  next[idx] = e.target.value;
                  onChange({ ...obj, [key]: next });
                }}
              />
            ))}
          </div>
        );
      } else {
        nodes.push(
          <div key={label} className="space-y-3 rounded-md border border-black/10 bg-neutral-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#460C27]">
              {label}
            </p>
            {(value as JsonObject[]).map((item, idx) => (
              <div
                key={`${label}-${idx}`}
                className="space-y-3 rounded border border-black/10 bg-white p-3"
              >
                {renderStructuredFields(
                  item,
                  (updatedItem) => {
                    const next = [...value];
                    next[idx] = updatedItem;
                    onChange({ ...obj, [key]: next });
                  },
                  `${key} #${idx + 1}`
                )}
              </div>
            ))}
          </div>
        );
      }
    } else if (value && typeof value === "object") {
      nodes.push(
        <div
          key={label}
          className="space-y-3 rounded-md border border-black/10 bg-neutral-50/70 p-4"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[#460C27]">
            {label}
          </p>
          {renderStructuredFields(
            value as JsonObject,
            (updatedChild) => onChange({ ...obj, [key]: updatedChild }),
            label
          )}
        </div>
      );
    }
  }

  return nodes;
}

export function WebsiteContentManager({
  initialPages,
}: {
  initialPages: PageRow[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(initialPages[0]?.id ?? "");
  const selectedPage = initialPages.find((p) => p.id === selectedId);

  const [formState, setFormState] = useState<JsonObject>(() =>
    selectedPage
      ? (selectedPage.draft_content ?? selectedPage.content)
      : {}
  );
  const [saving, setSaving] = useState(false);

  function selectPage(page: PageRow) {
    setSelectedId(page.id);
    setFormState(page.draft_content ?? page.content);
  }

  async function handleSave(publishNow: boolean) {
    if (!selectedPage) return;
    setSaving(true);
    const res = await savePageDraftAction(selectedPage.id, formState, publishNow);
    setSaving(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(
      publishNow
        ? `"${selectedPage.title}" published to live website`
        : `Draft saved for "${selectedPage.title}"`
    );
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-black">
          Website Content
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Edit structured page copy. Save as draft without affecting the live site, or publish immediately.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {initialPages.map((page) => (
          <button
            key={page.id}
            type="button"
            onClick={() => selectPage(page)}
            className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              page.id === selectedId
                ? "border-[#460C27] bg-[#460C27] text-[#F7E6D6]"
                : "border-black/15 bg-white text-black hover:bg-neutral-50"
            }`}
          >
            {page.title}
          </button>
        ))}
      </div>

      {selectedPage ? (
        <AdminCard className="p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
            <div className="flex items-center gap-3">
              <h2 className="font-heading text-lg font-semibold text-black">
                {selectedPage.title}
              </h2>
              <AdminBadge
                variant={selectedPage.status === "published" ? "success" : "neutral"}
              >
                {selectedPage.status}
              </AdminBadge>
              {selectedPage.draft_content && (
                <AdminBadge variant="warning">Unpublished Draft</AdminBadge>
              )}
            </div>

            <div className="flex gap-2">
              <AdminButton
                variant="outline"
                disabled={saving}
                onClick={() => handleSave(false)}
              >
                <Save className="h-4 w-4" />
                Save Draft
              </AdminButton>
              <AdminButton disabled={saving} onClick={() => handleSave(true)}>
                <CheckCircle2 className="h-4 w-4" />
                {saving ? "Publishing..." : "Publish Changes"}
              </AdminButton>
            </div>
          </div>

          <div className="space-y-4">
            {renderStructuredFields(formState, setFormState)}
          </div>
        </AdminCard>
      ) : (
        <AdminCard className="p-8 text-center text-sm text-neutral-500">
          No CMS pages found. Run supabase/seed.sql first.
        </AdminCard>
      )}
    </div>
  );
}
