import { createHash } from "crypto";
import type { NextRequest } from "next/server";

interface RateLimitEntry {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const duplicateSubmissionStore = new Map<string, number>();

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    rateLimitStore.set(key, entry);
    return { allowed: false, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  rateLimitStore.set(key, entry);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkDuplicateSubmission(
  fingerprintInput: string,
  cooldownMs = 120_000
): boolean {
  const now = Date.now();
  const hash = createHash("sha256").update(fingerprintInput).digest("hex");

  // Periodic cleanup
  if (duplicateSubmissionStore.size > 500) {
    for (const [k, ts] of duplicateSubmissionStore.entries()) {
      if (now - ts > cooldownMs) {
        duplicateSubmissionStore.delete(k);
      }
    }
  }

  const lastSubmitted = duplicateSubmissionStore.get(hash);
  if (lastSubmitted && now - lastSubmitted < cooldownMs) {
    return true;
  }

  duplicateSubmissionStore.set(hash, now);
  return false;
}

export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (!origin || !host) {
    return true;
  }

  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

/**
 * Prevent spreadsheet formula injection (=, +, -, @, tab, CR) when exporting CSV.
 */
export function sanitizeCsvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  const needsPrefix = /^[=+\-@\t\r]/.test(str);
  const safe = needsPrefix ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}
