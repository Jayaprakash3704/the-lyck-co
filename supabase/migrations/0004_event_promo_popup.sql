-- ============================================================================
-- THE LYCK CO. — ADDITIVE MIGRATION: HOMEPAGE EVENT PROMOTIONAL POPUP
-- ============================================================================
-- Additive migration extending public.banners for homepage event popups.
-- Safe to run on top of 0001, 0002, and 0003.
-- Preserves all existing RLS policies and audit triggers on public.banners.
-- ============================================================================

-- 1. Extend banners.placement CHECK constraint to allow 'homepage_popup'
DO $$
DECLARE
  v_constraint_name TEXT;
BEGIN
  SELECT con.conname
  INTO v_constraint_name
  FROM pg_constraint con
  JOIN pg_class rel ON rel.oid = con.conrelid
  JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
  WHERE nsp.nspname = 'public'
    AND rel.relname = 'banners'
    AND con.contype = 'c'
    AND pg_get_constraintdef(con.oid) ILIKE '%placement%';

  IF v_constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.banners DROP CONSTRAINT %I', v_constraint_name);
  END IF;
END $$;

ALTER TABLE public.banners
  DROP CONSTRAINT IF EXISTS chk_banners_placement;

ALTER TABLE public.banners
  ADD CONSTRAINT chk_banners_placement
  CHECK (
    placement IN (
      'global_top',
      'homepage_hero',
      'division',
      'events',
      'homepage_popup'
    )
  );

-- 2. Link promotional popup banner to an existing event
ALTER TABLE public.banners
  ADD COLUMN IF NOT EXISTS event_id UUID REFERENCES public.events(id) ON DELETE SET NULL;

-- 3. Configure popup display frequency (default: once per browser session)
ALTER TABLE public.banners
  ADD COLUMN IF NOT EXISTS display_frequency TEXT NOT NULL DEFAULT 'once_per_session';

ALTER TABLE public.banners
  DROP CONSTRAINT IF EXISTS chk_banners_display_frequency;

ALTER TABLE public.banners
  ADD CONSTRAINT chk_banners_display_frequency
  CHECK (display_frequency IN ('once_per_session', 'once_per_day', 'every_visit'));

CREATE INDEX IF NOT EXISTS idx_banners_popup_event
  ON public.banners (placement, is_active, event_id)
  WHERE placement = 'homepage_popup';

-- 4. Explicit Google Maps URL for events (idempotent for existing 0001 installs)
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS map_url TEXT;

ALTER TABLE public.events
  DROP CONSTRAINT IF EXISTS chk_events_map_url_https;

ALTER TABLE public.events
  ADD CONSTRAINT chk_events_map_url_https
  CHECK (map_url IS NULL OR map_url = '' OR map_url ~* '^https://');
