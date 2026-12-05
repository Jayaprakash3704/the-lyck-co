import { createHash } from "crypto";
import type { NextRequest } from "next/server";
import { createPrivilegedSupabaseClient } from "@/lib/supabase/privileged";

interface RateLimitEntry {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const duplicateSubmissionStore = new Map<string, number>();

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkInMemoryRateLimit(
  keyHash: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(keyHash) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    rateLimitStore.set(keyHash, entry);
    return { allowed: false, retryAfterSeconds };
  }

  entry.timestamps.push(now);
  rateLimitStore.set(keyHash, entry);
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const keyHash = sha256(`rl:${key}`);
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  const supabase = createPrivilegedSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("consume_rate_limit", {
      p_key_hash: keyHash,
      p_max_requests: maxRequests,
      p_window_seconds: windowSeconds,
    });

    if (!error && Array.isArray(data) && data[0]) {
      const row = data[0] as { allowed: boolean; retry_after_seconds: number };
      return {
        allowed: Boolean(row.allowed),
        retryAfterSeconds: Number(row.retry_after_seconds ?? 0),
      };
    }
  }

  return checkInMemoryRateLimit(keyHash, maxRequests, windowMs);
}

export async function checkDuplicateSubmission(
  fingerprintInput: string,
  cooldownMs = 120_000
): Promise<boolean> {
  const hash = sha256(`dup:${fingerprintInput}`);
  const cooldownSeconds = Math.max(1, Math.ceil(cooldownMs / 1000));

  const supabase = createPrivilegedSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("consume_rate_limit", {
      p_key_hash: hash,
      p_max_requests: 1,
      p_window_seconds: cooldownSeconds,
    });

    if (!error && Array.isArray(data) && data[0]) {
      const row = data[0] as { allowed: boolean };
      return !Boolean(row.allowed);
    }
  }

  const now = Date.now();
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
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");

  if (!host) return false;

  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }

  return true;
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
