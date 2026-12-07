-- ============================================================================
-- AIDS WALE — Production Supabase Schema, Triggers, RLS & Private Storage
-- Safe, idempotent migration (does not drop existing tables or user data)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABLES
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  student_id text NOT NULL UNIQUE,
  branch text NOT NULL DEFAULT 'AI & Data Science'
    CHECK (branch = 'AI & Data Science'),
  division text NOT NULL,
  academic_year text NOT NULL,
  bio text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'admin')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  reviewed_by text
);

CREATE TABLE IF NOT EXISTS public.resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  semester integer NOT NULL CHECK (semester BETWEEN 1 AND 8),
  subject text NOT NULL,
  unit text NOT NULL,
  category text NOT NULL CHECK (
    category IN (
      'Lecture Notes',
      'PDF Notes',
      'Assignments',
      'Question Banks',
      'Previous Year Papers',
      'Practical Files',
      'Study Materials'
    )
  ),
  academic_year text NOT NULL,
  file_name text NOT NULL,
  file_path text NOT NULL UNIQUE,
  file_type text NOT NULL DEFAULT 'PDF' CHECK (file_type = 'PDF'),
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes > 0),
  uploaded_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  uploaded_by_name text NOT NULL,
  uploaded_by_division text,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name text NOT NULL,
  target_id text,
  target_name text,
  details text NOT NULL,
  timestamp timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.platform_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  community_name text NOT NULL DEFAULT 'AIDS WALE',
  allowed_branch text NOT NULL DEFAULT 'AI & Data Science',
  registration_open boolean NOT NULL DEFAULT true,
  max_upload_size_mb integer NOT NULL DEFAULT 15 CHECK (max_upload_size_mb BETWEEN 1 AND 100),
  require_admin_approval boolean NOT NULL DEFAULT true,
  allowed_divisions text[] NOT NULL DEFAULT ARRAY[
    'FE-AIDS-A','FE-AIDS-B','SE-AIDS-A','SE-AIDS-B',
    'TE-AIDS-A','TE-AIDS-B','BE-AIDS-A','BE-AIDS-B'
  ],
  academic_years text[] NOT NULL DEFAULT ARRAY[
    '2026-27','2025-26','2024-25','2023-24'
  ],
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.platform_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles (status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);
CREATE INDEX IF NOT EXISTS idx_resources_semester_category ON public.resources (semester, category);
CREATE INDEX IF NOT EXISTS idx_resources_uploaded_by ON public.resources (uploaded_by);
CREATE INDEX IF NOT EXISTS idx_resources_uploaded_at ON public.resources (uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON public.activity_logs (timestamp DESC);

-- ----------------------------------------------------------------------------
-- 2. SECURITY HELPER FUNCTIONS (SECURITY DEFINER avoids RLS recursion)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_approved_member()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND (role = 'admin' OR status = 'approved')
  );
$$;

-- ----------------------------------------------------------------------------
-- 3. TRIGGERS (Force student/pending on signup & prevent privilege escalation)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name text;
  v_student_id text;
  v_division text;
  v_academic_year text;
BEGIN
  v_full_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'full_name'), ''),
    split_part(COALESCE(NEW.email, 'student'), '@', 1)
  );
  v_student_id := COALESCE(
    NULLIF(upper(trim(NEW.raw_user_meta_data->>'student_id')), ''),
    'PRN-' || substr(replace(NEW.id::text, '-', ''), 1, 8)
  );
  v_division := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'division'), ''),
    'SE-AIDS-A'
  );
  v_academic_year := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'academic_year'), ''),
    '2026-27'
  );

  -- Always enforce student role & pending status regardless of client metadata
  INSERT INTO public.profiles (
    id, full_name, email, student_id, branch, division, academic_year, role, status
  )
  VALUES (
    NEW.id,
    v_full_name,
    lower(NEW.email),
    v_student_id,
    'AI & Data Science',
    v_division,
    v_academic_year,
    'student',
    'pending'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.activity_logs (type, actor_id, actor_name, details)
  VALUES (
    'registration_submitted',
    NEW.id,
    v_full_name,
    v_full_name || ' (' || v_student_id || ', ' || v_division || ') submitted membership application.'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.guard_profile_privilege_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow SQL Editor / service migrations (auth.uid() IS NULL) and verified admins
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.student_id IS DISTINCT FROM OLD.student_id
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.branch IS DISTINCT FROM OLD.branch
       OR NEW.approved_at IS DISTINCT FROM OLD.approved_at
       OR NEW.reviewed_by IS DISTINCT FROM OLD.reviewed_by THEN
      RAISE EXCEPTION 'Unauthorized: only administrators may modify membership status, role, or verified identity fields.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_privilege_columns ON public.profiles;
CREATE TRIGGER trg_guard_profile_privilege_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_privilege_columns();

CREATE OR REPLACE FUNCTION public.sync_resource_uploader_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.full_name IS DISTINCT FROM OLD.full_name
     OR NEW.division IS DISTINCT FROM OLD.division THEN
    UPDATE public.resources
    SET uploaded_by_name = NEW.full_name,
        uploaded_by_division = NEW.division
    WHERE uploaded_by = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_resource_uploader_profile ON public.profiles;
CREATE TRIGGER trg_sync_resource_uploader_profile
  AFTER UPDATE OF full_name, division ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_resource_uploader_profile();

CREATE OR REPLACE FUNCTION public.enforce_resource_uploader()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
  v_division text;
BEGIN
  SELECT full_name, division
  INTO v_name, v_division
  FROM public.profiles
  WHERE id = auth.uid();

  IF v_name IS NULL THEN
    RAISE EXCEPTION 'Authenticated profile not found.';
  END IF;

  NEW.uploaded_by := auth.uid();
  NEW.uploaded_by_name := v_name;
  NEW.uploaded_by_division := v_division;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_resource_uploader ON public.resources;
CREATE TRIGGER trg_enforce_resource_uploader
  BEFORE INSERT ON public.resources
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_resource_uploader();

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_own_or_admin_or_approved" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin_or_approved"
  ON public.profiles FOR SELECT
  USING (
    id = auth.uid()
    OR public.is_admin()
    OR (public.is_approved_member() AND status = 'approved' AND role = 'student')
  );

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- RESOURCES
DROP POLICY IF EXISTS "resources_select_approved_only" ON public.resources;
CREATE POLICY "resources_select_approved_only"
  ON public.resources FOR SELECT
  USING (public.is_approved_member());

DROP POLICY IF EXISTS "resources_insert_approved_only" ON public.resources;
CREATE POLICY "resources_insert_approved_only"
  ON public.resources FOR INSERT
  WITH CHECK (public.is_approved_member() AND uploaded_by = auth.uid());

DROP POLICY IF EXISTS "resources_delete_owner_or_admin" ON public.resources;
CREATE POLICY "resources_delete_owner_or_admin"
  ON public.resources FOR DELETE
  USING (public.is_admin() OR uploaded_by = auth.uid());

-- ACTIVITY LOGS
DROP POLICY IF EXISTS "activity_select_approved_or_admin" ON public.activity_logs;
CREATE POLICY "activity_select_approved_or_admin"
  ON public.activity_logs FOR SELECT
  USING (public.is_approved_member());

DROP POLICY IF EXISTS "activity_insert_authenticated" ON public.activity_logs;
CREATE POLICY "activity_insert_authenticated"
  ON public.activity_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND actor_id = auth.uid());

-- PLATFORM SETTINGS
DROP POLICY IF EXISTS "settings_select_public" ON public.platform_settings;
CREATE POLICY "settings_select_public"
  ON public.platform_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "settings_update_admin_only" ON public.platform_settings;
CREATE POLICY "settings_update_admin_only"
  ON public.platform_settings FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. PRIVATE STORAGE BUCKET & STORAGE RLS POLICIES
-- ----------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'academic-resources',
  'academic-resources',
  false,
  15728640,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_read_approved_only" ON storage.objects;
CREATE POLICY "storage_read_approved_only"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'academic-resources'
    AND public.is_approved_member()
  );

DROP POLICY IF EXISTS "storage_insert_own_folder_approved" ON storage.objects;
CREATE POLICY "storage_insert_own_folder_approved"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'academic-resources'
    AND public.is_approved_member()
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "storage_delete_owner_or_admin" ON storage.objects;
CREATE POLICY "storage_delete_owner_or_admin"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'academic-resources'
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );
