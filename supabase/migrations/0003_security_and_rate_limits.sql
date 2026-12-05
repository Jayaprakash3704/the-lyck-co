-- ============================================================================
-- THE LYCK CO. — SECURITY, PERSISTENT RATE LIMITING & AUDIT HARDENING
-- ============================================================================
-- Additive migration. Safe to run on top of 0001 and 0002.
-- ============================================================================

-- 1. Lightweight persistent rate-limiting & duplicate-guard table
-- Stores only SHA-256 hashes (no raw IP addresses or PII).
CREATE TABLE IF NOT EXISTS public.rate_limits (
  key_hash TEXT PRIMARY KEY,
  hits INTEGER NOT NULL DEFAULT 1,
  window_expires_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_expires_at
  ON public.rate_limits (window_expires_at);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Explicitly no anon or authenticated policies: only service_role / SECURITY DEFINER RPC accesses this table.

-- 2. Atomic rate-limit check-and-increment RPC
CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  p_key_hash TEXT,
  p_max_requests INTEGER,
  p_window_seconds INTEGER
)
RETURNS TABLE (allowed BOOLEAN, retry_after_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_expires_at TIMESTAMPTZ := v_now + make_interval(secs => p_window_seconds);
  v_hits INTEGER;
  v_window_expires TIMESTAMPTZ;
BEGIN
  -- Bounded opportunistic cleanup of expired records to prevent unbounded table growth
  DELETE FROM public.rate_limits
  WHERE key_hash IN (
    SELECT rl.key_hash
    FROM public.rate_limits rl
    WHERE rl.window_expires_at < v_now
    LIMIT 50
  );

  INSERT INTO public.rate_limits (key_hash, hits, window_expires_at, updated_at)
  VALUES (p_key_hash, 1, v_expires_at, v_now)
  ON CONFLICT (key_hash) DO UPDATE
  SET
    hits = CASE
      WHEN public.rate_limits.window_expires_at <= v_now THEN 1
      ELSE public.rate_limits.hits + 1
    END,
    window_expires_at = CASE
      WHEN public.rate_limits.window_expires_at <= v_now THEN v_expires_at
      ELSE public.rate_limits.window_expires_at
    END,
    updated_at = v_now
  RETURNING public.rate_limits.hits, public.rate_limits.window_expires_at
  INTO v_hits, v_window_expires;

  IF v_hits > p_max_requests THEN
    RETURN QUERY SELECT
      FALSE,
      GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_window_expires - v_now)))::INTEGER);
  ELSE
    RETURN QUERY SELECT TRUE, 0;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER) FROM anon;
REVOKE ALL ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;

-- 3. Align website-media storage bucket MIME types with app restrictions (disallow SVG)
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'image/webp',
  'image/avif',
  'image/jpeg',
  'image/png',
  'video/mp4',
  'video/webm'
]
WHERE id = 'website-media';

-- 4. Attach missing audit triggers for banners, announcements, media, and seo_metadata
DROP TRIGGER IF EXISTS trg_audit_banners ON public.banners;
CREATE TRIGGER trg_audit_banners
  AFTER INSERT OR UPDATE OR DELETE ON public.banners
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_announcements ON public.announcements;
CREATE TRIGGER trg_audit_announcements
  AFTER INSERT OR UPDATE OR DELETE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_media ON public.media;
CREATE TRIGGER trg_audit_media
  AFTER INSERT OR UPDATE OR DELETE ON public.media
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_seo_metadata ON public.seo_metadata;
CREATE TRIGGER trg_audit_seo_metadata
  AFTER INSERT OR UPDATE OR DELETE ON public.seo_metadata
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

-- 5. Update legacy placeholder logo paths in site_settings to official brand assets
UPDATE public.site_settings
SET
  logo_dark_url = '/brand/lyck-logo-compact.webp',
  logo_light_url = '/brand/lyck-logo-full.webp'
WHERE singleton_key = 'default'
  AND (
    logo_dark_url = '/brand/lyck-logo-dark.svg'
    OR logo_light_url = '/brand/lyck-logo-light.svg'
  );
