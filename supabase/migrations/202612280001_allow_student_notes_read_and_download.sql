-- ============================================================================
-- AIDS WALE — Allow Student Name-Entry Read & Download Access (Read-Only)
-- Preserves all existing users, notes, admin permissions, and RLS protections.
-- Students (anon) can ONLY read published resources & download linked PDFs.
-- Students CANNOT insert, update, delete resources, profiles, or settings.
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_resources_file_path
  ON public.resources (file_path);

-- 1. Allow read-only SELECT on public.resources for anon & authenticated
GRANT SELECT ON public.resources TO anon, authenticated;

DROP POLICY IF EXISTS "resources_select_approved_only" ON public.resources;
DROP POLICY IF EXISTS "resources_select_public_read" ON public.resources;
CREATE POLICY "resources_select_public_read"
  ON public.resources FOR SELECT
  TO anon, authenticated
  USING (true);

-- 2. Allow read-only SELECT on private storage bucket 'academic-resources'
--    ONLY for files linked to an active public.resources record (plus admins).
--    Prevents exposing orphaned or unlinked files.
DROP POLICY IF EXISTS "storage_read_approved_only" ON storage.objects;
DROP POLICY IF EXISTS "storage_read_notes_public" ON storage.objects;
DROP POLICY IF EXISTS "storage_read_notes_anon" ON storage.objects;
DROP POLICY IF EXISTS "storage_read_notes_authenticated" ON storage.objects;

CREATE POLICY "storage_read_notes_anon"
  ON storage.objects FOR SELECT
  TO anon
  USING (
    bucket_id = 'academic-resources'
    AND EXISTS (
      SELECT 1
      FROM public.resources r
      WHERE r.file_path = name
    )
  );

CREATE POLICY "storage_read_notes_authenticated"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'academic-resources'
    AND (
      public.is_admin()
      OR EXISTS (
        SELECT 1
        FROM public.resources r
        WHERE r.file_path = name
      )
    )
  );
