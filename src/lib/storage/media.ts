import { randomUUID } from "crypto";

export const MEDIA_LIMITS = {
  IMAGE_TARGET_BYTES: 500 * 1024, // 500 KB recommended
  BANNER_MAX_BYTES: 1024 * 1024, // 1 MB max for banner images
  VIDEO_MAX_BYTES: 20 * 1024 * 1024, // 20 MB max for short promotional videos
  RESUME_MAX_BYTES: 2 * 1024 * 1024, // 2 MB max for PDF resumes
} as const;

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/webp",
  "image/avif",
  "image/jpeg",
  "image/png",
]);

export const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm"]);

export const ALLOWED_RESUME_MIMES = new Set(["application/pdf"]);

export function validateFileMagicBytes(
  bytes: Uint8Array,
  mimeType: string
): boolean {
  if (bytes.length < 4) return false;

  if (mimeType === "application/pdf") {
    // %PDF
    return (
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46
    );
  }

  if (mimeType === "image/png") {
    // 89 50 4E 47
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (mimeType === "image/jpeg") {
    // FF D8 FF
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mimeType === "image/webp") {
    // RIFF....WEBP
    if (bytes.length < 12) return false;
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  if (mimeType === "image/avif") {
    // ....ftypavif or ....ftypavis
    if (bytes.length < 12) return false;
    return (
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70
    );
  }

  if (mimeType === "video/mp4") {
    if (bytes.length < 8) return false;
    return (
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70
    );
  }

  if (mimeType === "video/webm") {
    // 1A 45 DF A3
    return (
      bytes[0] === 0x1a &&
      bytes[1] === 0x45 &&
      bytes[2] === 0xdf &&
      bytes[3] === 0xa3
    );
  }

  return false;
}

export function getSafeExtensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "video/mp4":
      return "mp4";
    case "video/webm":
      return "webm";
    case "application/pdf":
      return "pdf";
    default:
      return "bin";
  }
}

export function generateUniqueStoragePath(
  folder: string,
  mimeType: string
): string {
  const ext = getSafeExtensionForMime(mimeType);
  const now = new Date();
  const ym = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const cleanFolder = folder.replace(/[^a-z0-9/_-]/gi, "").replace(/^\/+|\/+$/g, "");
  return `${cleanFolder}/${ym}/${randomUUID()}.${ext}`;
}
