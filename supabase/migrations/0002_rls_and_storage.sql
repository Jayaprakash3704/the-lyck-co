-- ============================================================================
-- THE LYCK CO. — ROW LEVEL SECURITY, AUDIT TRIGGERS & STORAGE
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Security Helper Functions (Non-recursive, fixed search_path)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN FALSE
    ELSE EXISTS (
      SELECT 1
      FROM public.admin_profiles ap
      WHERE ap.id = auth.uid()
        AND ap.is_active = TRUE
        AND ap.role IN ('super_admin', 'editor')
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN FALSE
    ELSE EXISTS (
      SELECT 1
      FROM public.admin_profiles ap
      WHERE ap.id = auth.uid()
        AND ap.is_active = TRUE
        AND ap.role = 'super_admin'
    )
  END;
$$;

REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_super_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_super_admin() TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Database-enforced Audit Logging Trigger (No secrets or PII logged)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_audit_log()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_entity_id TEXT;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_entity_id := OLD.id::TEXT;
  ELSE
    v_entity_id := NEW.id::TEXT;
  END IF;

  INSERT INTO public.audit_logs (admin_id, action, entity_type, entity_id, metadata)
  VALUES (
    auth.uid(),
    LOWER(TG_OP),
    TG_TABLE_NAME,
    v_entity_id,
    jsonb_build_object('table', TG_TABLE_NAME, 'op', TG_OP)
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

-- Attach audit triggers to critical tables
DROP TRIGGER IF EXISTS trg_audit_admin_profiles ON public.admin_profiles;
CREATE TRIGGER trg_audit_admin_profiles
  AFTER INSERT OR UPDATE OR DELETE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_site_settings ON public.site_settings;
CREATE TRIGGER trg_audit_site_settings
  AFTER INSERT OR UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_brands ON public.brands;
CREATE TRIGGER trg_audit_brands
  AFTER INSERT OR UPDATE OR DELETE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_pages ON public.pages;
CREATE TRIGGER trg_audit_pages
  AFTER INSERT OR UPDATE OR DELETE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_services ON public.services;
CREATE TRIGGER trg_audit_services
  AFTER INSERT OR UPDATE OR DELETE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_events ON public.events;
CREATE TRIGGER trg_audit_events
  AFTER INSERT OR UPDATE OR DELETE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_enquiries ON public.enquiries;
CREATE TRIGGER trg_audit_enquiries
  AFTER UPDATE OR DELETE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_jobs ON public.jobs;
CREATE TRIGGER trg_audit_jobs
  AFTER INSERT OR UPDATE OR DELETE ON public.jobs
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

DROP TRIGGER IF EXISTS trg_audit_applications ON public.applications;
CREATE TRIGGER trg_audit_applications
  AFTER UPDATE OR DELETE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.record_audit_log();

-- ----------------------------------------------------------------------------
-- 3. Enable RLS on all 14 tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3b. Explicit Schema & Table Privileges (RLS enforces row-level access)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.site_settings, public.brands, public.pages, public.services,
  public.events, public.media, public.banners, public.announcements,
  public.jobs, public.seo_metadata TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.site_settings, public.brands, public.pages,
  public.services, public.events, public.media, public.banners, public.announcements,
  public.jobs, public.seo_metadata TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_profiles, public.enquiries,
  public.applications, public.audit_logs TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ----------------------------------------------------------------------------
-- 4. RLS Policies
-- ----------------------------------------------------------------------------

-- admin_profiles: users can read own active profile; only super_admin can list/manage all
CREATE POLICY "Admins can view own profile"
  ON public.admin_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_super_admin());

CREATE POLICY "Super admins can insert admin profiles"
  ON public.admin_profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins can update admin profiles"
  ON public.admin_profiles FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins can delete admin profiles"
  ON public.admin_profiles FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- site_settings: public read; super_admin write
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Super admins can manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- brands: public reads non-draft brands; active admins manage all
CREATE POLICY "Public can read visible brands"
  ON public.brands FOR SELECT
  TO anon, authenticated
  USING (status <> 'draft' OR public.is_active_admin());

CREATE POLICY "Admins can manage brands"
  ON public.brands FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update brands"
  ON public.brands FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete brands"
  ON public.brands FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- pages: public reads published pages; active admins manage all
CREATE POLICY "Public can read published pages"
  ON public.pages FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_active_admin());

CREATE POLICY "Admins can insert pages"
  ON public.pages FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update pages"
  ON public.pages FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete pages"
  ON public.pages FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- services: public reads published services; active admins manage all
CREATE POLICY "Public can read published services"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_active_admin());

CREATE POLICY "Admins can insert services"
  ON public.services FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update services"
  ON public.services FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete services"
  ON public.services FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- events: public reads published events; active admins manage all
CREATE POLICY "Public can read published events"
  ON public.events FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_active_admin());

CREATE POLICY "Admins can insert events"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update events"
  ON public.events FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete events"
  ON public.events FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- media: public reads website-media metadata only; active admins manage all
CREATE POLICY "Public can read website media metadata"
  ON public.media FOR SELECT
  TO anon, authenticated
  USING (storage_bucket = 'website-media' OR public.is_active_admin());

CREATE POLICY "Admins can insert media metadata"
  ON public.media FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update media metadata"
  ON public.media FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete media metadata"
  ON public.media FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- banners: public reads active banners within schedule; active admins manage all
CREATE POLICY "Public can read active scheduled banners"
  ON public.banners FOR SELECT
  TO anon, authenticated
  USING (
    (
      is_active = TRUE
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (ends_at IS NULL OR ends_at >= NOW())
    )
    OR public.is_active_admin()
  );

CREATE POLICY "Admins can insert banners"
  ON public.banners FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update banners"
  ON public.banners FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete banners"
  ON public.banners FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- announcements: public reads published & active announcements; active admins manage all
CREATE POLICY "Public can read active announcements"
  ON public.announcements FOR SELECT
  TO anon, authenticated
  USING (
    (
      status = 'published'
      AND (starts_at IS NULL OR starts_at <= NOW())
      AND (expires_at IS NULL OR expires_at >= NOW())
    )
    OR public.is_active_admin()
  );

CREATE POLICY "Admins can insert announcements"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update announcements"
  ON public.announcements FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete announcements"
  ON public.announcements FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- enquiries: NEVER publicly readable or directly insertable by anon
-- Only super_admin can read/manage confidential customer enquiries
CREATE POLICY "Super admins can view enquiries"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (public.is_super_admin());

CREATE POLICY "Super admins can update enquiries"
  ON public.enquiries FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins can delete enquiries"
  ON public.enquiries FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- jobs: public reads published jobs; active admins manage all
CREATE POLICY "Public can read published jobs"
  ON public.jobs FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_active_admin());

CREATE POLICY "Admins can insert jobs"
  ON public.jobs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update jobs"
  ON public.jobs FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete jobs"
  ON public.jobs FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- applications: NEVER publicly readable or directly insertable by anon
-- Only super_admin can read/manage confidential job applications
CREATE POLICY "Super admins can view applications"
  ON public.applications FOR SELECT
  TO authenticated
  USING (public.is_super_admin());

CREATE POLICY "Super admins can update applications"
  ON public.applications FOR UPDATE
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins can delete applications"
  ON public.applications FOR DELETE
  TO authenticated
  USING (public.is_super_admin());

-- seo_metadata: public read; active admins manage
CREATE POLICY "Public can read seo metadata"
  ON public.seo_metadata FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "Admins can insert seo metadata"
  ON public.seo_metadata FOR INSERT
  TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can update seo metadata"
  ON public.seo_metadata FOR UPDATE
  TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins can delete seo metadata"
  ON public.seo_metadata FOR DELETE
  TO authenticated
  USING (public.is_active_admin());

-- audit_logs: super_admin read only; no direct client insert/update/delete
CREATE POLICY "Super admins can read audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 5. Storage Buckets & Access Policies
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'website-media',
    'website-media',
    TRUE,
    20971520, -- 20 MB max (for short promotional videos; images enforced at 500KB-1MB in app)
    ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'image/svg+xml', 'video/mp4', 'video/webm']
  ),
  (
    'draft-media',
    'draft-media',
    FALSE,
    20971520,
    ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'image/svg+xml', 'video/mp4', 'video/webm']
  ),
  (
    'resumes',
    'resumes',
    FALSE,
    2097152, -- 2 MB PDF only
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- website-media: public read, active admin write/delete
CREATE POLICY "Public read website-media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'website-media');

CREATE POLICY "Admins upload website-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'website-media' AND public.is_active_admin());

CREATE POLICY "Admins update website-media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'website-media' AND public.is_active_admin())
  WITH CHECK (bucket_id = 'website-media' AND public.is_active_admin());

CREATE POLICY "Admins delete website-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'website-media' AND public.is_active_admin());

-- draft-media: active admin only
CREATE POLICY "Admins read draft-media"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'draft-media' AND public.is_active_admin());

CREATE POLICY "Admins upload draft-media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'draft-media' AND public.is_active_admin());

CREATE POLICY "Admins delete draft-media"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'draft-media' AND public.is_active_admin());

-- resumes: super_admin read/delete only (uploads go through validated server route)
CREATE POLICY "Super admins read resumes"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'resumes' AND public.is_super_admin());

CREATE POLICY "Super admins delete resumes"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'resumes' AND public.is_super_admin());
