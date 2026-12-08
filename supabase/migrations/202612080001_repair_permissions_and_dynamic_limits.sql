-- ============================================================================
-- AIDS WALE — Non-Destructive Permission, Sync & Dynamic Upload Limit Repair
-- Safe to run on an existing database. Preserves all user data & RLS rules.
-- ============================================================================

-- 1. Schema & Table-Level PostgreSQL GRANTs (Required before RLS evaluates)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- profiles: authenticated users can SELECT (filtered by RLS) and UPDATE own permitted cols (guarded by trigger)
REVOKE ALL ON public.profiles FROM anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

-- resources: approved members & admins can SELECT, INSERT, DELETE (filtered by RLS)
REVOKE ALL ON public.resources FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.resources TO authenticated;

-- activity_logs: read-only for approved members & admins (written exclusively by SECURITY DEFINER triggers)
REVOKE ALL ON public.activity_logs FROM anon, authenticated;
GRANT SELECT ON public.activity_logs TO authenticated;

-- platform_settings: public/anon can read registration_open & divisions; only admins can UPDATE (enforced by RLS)
REVOKE ALL ON public.platform_settings FROM anon, authenticated;
GRANT SELECT ON public.platform_settings TO anon, authenticated;
GRANT UPDATE ON public.platform_settings TO authenticated;

-- Ensure helper functions are executable by authenticated users
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON FUNCTION public.is_approved_member() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_approved_member() TO authenticated;

-- 2. Sync dynamic max_upload_size_mb to Storage bucket file_size_limit
ALTER TABLE public.platform_settings
  DROP CONSTRAINT IF EXISTS platform_settings_max_upload_size_mb_check;
ALTER TABLE public.platform_settings
  ADD CONSTRAINT platform_settings_max_upload_size_mb_check
  CHECK (max_upload_size_mb BETWEEN 1 AND 50);

CREATE OR REPLACE FUNCTION public.sync_storage_bucket_size_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, storage
AS $$
BEGIN
  UPDATE storage.buckets
  SET file_size_limit = NEW.max_upload_size_mb::bigint * 1048576
  WHERE id = 'academic-resources';
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_storage_bucket_size_limit() FROM PUBLIC;
DROP TRIGGER IF EXISTS trg_sync_storage_bucket_size_limit ON public.platform_settings;
CREATE TRIGGER trg_sync_storage_bucket_size_limit
  AFTER INSERT OR UPDATE OF max_upload_size_mb ON public.platform_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_storage_bucket_size_limit();

-- Apply current platform_settings.max_upload_size_mb to storage.buckets immediately
UPDATE storage.buckets b
SET public = false,
    allowed_mime_types = ARRAY['application/pdf'],
    file_size_limit = COALESCE(
      (SELECT max_upload_size_mb::bigint * 1048576 FROM public.platform_settings WHERE id = 1),
      15728640
    )
WHERE b.id = 'academic-resources';

-- 3. Safely backfill any auth.users missing a public.profiles row (idempotent, non-destructive)
INSERT INTO public.profiles (
  id,
  full_name,
  email,
  student_id,
  student_id_verified,
  branch,
  division,
  academic_year,
  role,
  status,
  created_at
)
SELECT
  u.id,
  COALESCE(
    NULLIF(trim(u.raw_user_meta_data->>'full_name'), ''),
    NULLIF(trim(u.raw_user_meta_data->>'name'), ''),
    split_part(COALESCE(u.email, 'student'), '@', 1)
  ),
  lower(u.email),
  CASE
    WHEN upper(trim(COALESCE(u.raw_user_meta_data->>'student_id', ''))) ~ '^[A-Z0-9_-]{4,32}$'
      THEN upper(trim(u.raw_user_meta_data->>'student_id'))
    ELSE 'PRN-' || upper(substr(replace(u.id::text, '-', ''), 1, 10))
  END,
  false,
  'AI & Data Science',
  COALESCE(NULLIF(trim(u.raw_user_meta_data->>'division'), ''), 'SE-AIDS-A'),
  COALESCE(NULLIF(trim(u.raw_user_meta_data->>'academic_year'), ''), '2026-27'),
  'student',
  'pending',
  u.created_at
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE p.id IS NULL
  AND u.email IS NOT NULL
ON CONFLICT DO NOTHING;
