"use client";

import { Copy, ExternalLink, Search, Trash2, Upload } from "lucide-react";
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
} from "@/components/ui/admin/primitives";
import {
  deleteMediaAction,
  getDraftMediaSignedUrlAction,
  updateMediaAltTextAction,
  uploadMediaAction,
} from "@/lib/actions/admin/media";
import type { MediaBucketDb, MediaRow } from "@/types/database.types";

export function MediaManager({
  initialMedia,
  supabaseUrl,
}: {
  initialMedia: MediaRow[];
  supabaseUrl: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [bucket, setBucket] = useState<"website-media" | "draft-media">("website-media");
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialMedia;
    return initialMedia.filter(
      (m) =>
        m.file_name.toLowerCase().includes(q) ||
        m.alt_text.toLowerCase().includes(q)
    );
  }, [initialMedia, search]);

  function getPublicUrl(item: MediaRow) {
    return `${supabaseUrl}/storage/v1/object/public/${item.storage_bucket}/${item.storage_path}`;
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", bucket);
    fd.append("altText", altText);

    const res = await uploadMediaAction(fd);
    setUploading(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(`Uploaded ${file.name}`);
    setAltText("");
    router.refresh();
  }

  async function handleCopyUrl(item: MediaRow) {
    if (item.storage_bucket === "website-media") {
      await navigator.clipboard.writeText(getPublicUrl(item));
      toast.success("Public URL copied");
      return;
    }

    const res = await getDraftMediaSignedUrlAction(item.storage_path);
    if (res.error || !res.signedUrl) {
      toast.error(res.error ?? "Failed to create signed URL");
      return;
    }
    await navigator.clipboard.writeText(res.signedUrl);
    toast.success("Temporary signed URL (2 min) copied");
  }

  async function handleOpenDraft(item: MediaRow) {
    const res = await getDraftMediaSignedUrlAction(item.storage_path);
    if (res.error || !res.signedUrl) {
      toast.error(res.error ?? "Failed to open file");
      return;
    }
    window.open(res.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleDelete(item: MediaRow) {
    if (!confirm(`Delete "${item.file_name}"?`)) return;
    const res = await deleteMediaAction(
      item.id,
      item.storage_bucket as MediaBucketDb,
      item.storage_path
    );
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Media deleted");
    router.refresh();
  }

  async function handleAltUpdate(id: string, currentAlt: string) {
    const nextAlt = prompt("Update alt text:", currentAlt);
    if (nextAlt === null) return;
    const res = await updateMediaAltTextAction(id, nextAlt);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Alt text updated");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-black">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Upload WebP, AVIF, JPEG, PNG images (max 1 MB) or short MP4/WebM videos (max 20 MB).
        </p>
      </div>

      <AdminCard className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <AdminLabel>Target Bucket</AdminLabel>
            <AdminSelect
              value={bucket}
              onChange={(e) =>
                setBucket(e.target.value as "website-media" | "draft-media")
              }
            >
              <option value="website-media">website-media (Public)</option>
              <option value="draft-media">draft-media (Private)</option>
            </AdminSelect>
          </div>
          <div>
            <AdminLabel>Alternative Text</AdminLabel>
            <AdminInput
              placeholder="Descriptive alt text for accessibility"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
            />
          </div>
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFileUpload(e.dataTransfer.files[0]);
          }}
          className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors ${
            dragActive
              ? "border-[#460C27] bg-[#F7E6D6]/40"
              : "border-black/20 hover:border-[#460C27]/50"
          }`}
        >
          <Upload className="h-6 w-6 text-[#460C27]" />
          <p className="mt-2 text-sm font-medium text-black">
            {uploading ? "Uploading..." : "Drag and drop a file here, or click to browse"}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Target 500 KB for standard images · 1 MB max for banners · 20 MB max for short videos
          </p>
          <input
            type="file"
            className="sr-only"
            disabled={uploading}
            accept="image/webp,image/avif,image/jpeg,image/png,video/mp4,video/webm"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
        </label>
      </AdminCard>

      <AdminCard className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="search"
            placeholder="Search media by filename or alt text..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-black/15 py-1.5 pl-9 pr-3 text-sm focus:border-[#460C27] focus:outline-none"
          />
        </div>
      </AdminCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <AdminCard className="col-span-full p-8 text-center text-sm text-neutral-500">
            No media files uploaded yet.
          </AdminCard>
        ) : (
          filtered.map((item) => (
            <AdminCard key={item.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <AdminBadge
                    variant={
                      item.storage_bucket === "website-media"
                        ? "success"
                        : "warning"
                    }
                  >
                    {item.storage_bucket}
                  </AdminBadge>
                  <span className="text-xs text-neutral-500">
                    {(item.file_size / 1024).toFixed(0)} KB
                  </span>
                </div>

                {item.storage_bucket === "website-media" &&
                  item.mime_type.startsWith("image/") && (
                    <div className="mt-3 aspect-video overflow-hidden rounded border border-black/10 bg-neutral-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getPublicUrl(item)}
                        alt={item.alt_text}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                <p className="mt-3 truncate text-sm font-medium text-black">
                  {item.file_name}
                </p>
                <button
                  type="button"
                  onClick={() => handleAltUpdate(item.id, item.alt_text)}
                  className="mt-1 text-left text-xs text-neutral-500 hover:text-[#460C27] hover:underline"
                >
                  Alt: {item.alt_text || "Click to add alt text"}
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3">
                <div className="flex gap-1">
                  <AdminButton
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyUrl(item)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </AdminButton>
                  {item.storage_bucket === "draft-media" && (
                    <AdminButton
                      size="sm"
                      variant="ghost"
                      onClick={() => handleOpenDraft(item)}
                      title="Open signed URL"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </AdminButton>
                  )}
                </div>
                <AdminButton
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(item)}
                  title="Delete media"
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                </AdminButton>
              </div>
            </AdminCard>
          ))
        )}
      </div>
    </div>
  );
}
