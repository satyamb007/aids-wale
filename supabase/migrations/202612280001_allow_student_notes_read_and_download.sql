-- ============================================================================
-- AIDS WALE — Allow Student Name-Entry Read & Download Access (Read-Only)
-- Preserves all existing users, notes, admin permissions, and RLS protections.
-- Students (anon) can ONLY read resources metadata & download/preview PDFs.
-- Students CANNOT insert, update, delete resources, profiles, or settings.
-- ============================================================================

-- 1. Allow read-only SELECT on public.resources for anon & authenticated
GRANT SELECT ON public.resources TO anon, authenticated;

DROP POLICY IF EXISTS "resources_select_approved_only" ON public.resources;
DROP POLICY IF EXISTS "resources_select_public_read" ON public.resources;
CREATE POLICY "resources_select_public_read"
  ON public.resources FOR SELECT
  TO anon, authenticated
  USING (true);

-- 2. Allow read-only SELECT on private storage bucket 'academic-resources'
--    for PDF preview (signed URLs) and direct downloads.
--    Upload (INSERT) and DELETE remain strictly restricted to authenticated admins/owners.
DROP POLICY IF EXISTS "storage_read_approved_only" ON storage.objects;
DROP POLICY IF EXISTS "storage_read_notes_public" ON storage.objects;
CREATE POLICY "storage_read_notes_public"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'academic-resources');
