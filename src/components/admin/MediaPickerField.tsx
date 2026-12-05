"use client";

import { ImageIcon, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AdminButton, AdminInput, AdminLabel } from "@/components/ui/admin/primitives";
import { uploadMediaAction } from "@/lib/actions/admin/media";
import type { MediaRow } from "@/types/database.types";

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  mediaItems: MediaRow[];
  supabaseUrl: string;
  placeholder?: string;
  helperText?: string;
  altTextHint?: string;
}

export function MediaPickerField({
  label,
  value,
  onChange,
  mediaItems,
  supabaseUrl,
  placeholder = "https://... or upload an image below",
  helperText = "Recommended ≤ 500 KB (max 1 MB). WebP, AVIF, JPEG, or PNG.",
  altTextHint = "Promotional image",
}: MediaPickerFieldProps) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const imageLibrary = mediaItems.filter(
    (m) => m.storage_bucket === "website-media" && m.mime_type.startsWith("image/")
  );

  function getPublicUrl(item: MediaRow) {
    return `${supabaseUrl}/storage/v1/object/public/${item.storage_bucket}/${item.storage_path}`;
  }

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    if (!supabaseUrl) {
      toast.error("Supabase URL is not configured for media uploads.");
      return;
    }

    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "website-media");
    fd.append("altText", altTextHint || file.name);

    const res = await uploadMediaAction(fd);
    setUploading(false);

    if (res.error || !res.storagePath) {
      toast.error(res.error ?? "Failed to upload image.");
      return;
    }

    const publicUrl = `${supabaseUrl}/storage/v1/object/public/website-media/${res.storagePath}`;
    onChange(publicUrl);
    toast.success(`Uploaded ${file.name}`);
    router.refresh();
  }

  return (
    <div className="space-y-2.5">
      <AdminLabel>{label}</AdminLabel>

      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-[220px] flex-1">
          <AdminInput
            className="mt-0"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>

        <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-black/15 bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-neutral-50">
          <Upload className="h-3.5 w-3.5 text-[#460C27]" />
          <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          <input
            type="file"
            className="sr-only"
            disabled={uploading}
            accept="image/webp,image/avif,image/jpeg,image/png"
            onChange={(e) => {
              handleFileSelect(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>

        <AdminButton
          type="button"
          size="sm"
          variant="outline"
          className="h-9"
          onClick={() => setLibraryOpen((prev) => !prev)}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>{libraryOpen ? "Hide Library" : "Media Library"}</span>
        </AdminButton>

        {value && (
          <AdminButton
            type="button"
            size="sm"
            variant="ghost"
            className="h-9"
            onClick={() => onChange("")}
            title="Clear image"
          >
            <Trash2 className="h-3.5 w-3.5 text-neutral-600" />
          </AdminButton>
        )}
      </div>

      <p className="text-xs text-neutral-500">{helperText}</p>

      {value && (
        <div className="flex items-center gap-3 rounded-md border border-black/10 bg-neutral-50 p-2.5">
          <div className="h-14 w-24 shrink-0 overflow-hidden rounded border border-black/10 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Selected preview"
              className="h-full w-full object-cover"
            />
          </div>
          <p className="min-w-0 flex-1 truncate text-xs text-neutral-600">
            {value}
          </p>
        </div>
      )}

      {libraryOpen && (
        <div className="rounded-md border border-black/15 bg-neutral-50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-600">
            Select from website-media ({imageLibrary.length})
          </p>
          {imageLibrary.length === 0 ? (
            <p className="text-xs text-neutral-500">
              No public images uploaded yet. Use &ldquo;Upload Image&rdquo; above to add one.
            </p>
          ) : (
            <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4">
              {imageLibrary.map((item) => {
                const url = getPublicUrl(item);
                const selected = value === url;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(url);
                      setLibraryOpen(false);
                    }}
                    className={`group overflow-hidden rounded border text-left transition-colors ${
                      selected
                        ? "border-[#460C27] ring-2 ring-[#460C27]/30"
                        : "border-black/10 bg-white hover:border-[#460C27]/50"
                    }`}
                  >
                    <div className="aspect-video bg-neutral-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={item.alt_text}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="truncate px-2 py-1 text-[11px] font-medium text-neutral-700">
                      {item.file_name}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
