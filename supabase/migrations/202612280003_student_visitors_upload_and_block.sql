-- ============================================================================
-- AIDS WALE — Student Visitor ID, Blocking, and Unapproved Student PDF Upload
-- Preserves all existing profiles, resources, activity_logs, and settings.
-- ============================================================================

-- 1. Add unique student_code and is_blocked to public.student_visitors
ALTER TABLE public.student_visitors
  ADD COLUMN IF NOT EXISTS student_code text;

ALTER TABLE public.student_visitors
  ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false;

UPDATE public.student_visitors
SET student_code = 'AIDS-' || upper(substr(replace(id::text, '-', ''), 1, 6))
WHERE student_code IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_student_visitors_code
  ON public.student_visitors (student_code);

-- Admin can SELECT, UPDATE (block/unblock), and DELETE visitors
GRANT SELECT, UPDATE, DELETE ON public.student_visitors TO authenticated;

DROP POLICY IF EXISTS "visitors_update_admin_only" ON public.student_visitors;
CREATE POLICY "visitors_update_admin_only"
  ON public.student_visitors FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 2. Update visitor RPCs to handle NULL token, student_code & is_blocked
CREATE OR REPLACE FUNCTION public.register_student_visitor(
  p_visitor_token uuid,
  p_visitor_name text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_clean text := trim(coalesce(p_visitor_name, ''));
  v_existing public.student_visitors%ROWTYPE;
  v_row public.student_visitors%ROWTYPE;
  v_code text;
BEGIN
  IF p_visitor_token IS NULL THEN
    RAISE EXCEPTION 'Visitor session token is required.';
  END IF;

  IF char_length(v_clean) < 2 OR char_length(v_clean) > 80 THEN
    RAISE EXCEPTION 'Visitor name must be between 2 and 80 characters.';
  END IF;

  SELECT * INTO v_existing
  FROM public.student_visitors
  WHERE visitor_token = p_visitor_token;

  IF FOUND AND v_existing.is_blocked THEN
    RAISE EXCEPTION 'Your access has been blocked by the administrator.';
  END IF;

  v_code := 'AIDS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  INSERT INTO public.student_visitors (
    visitor_token, visitor_name, student_code, is_blocked, first_visited_at, last_visited_at
  )
  VALUES (p_visitor_token, v_clean, v_code, false, now(), now())
  ON CONFLICT (visitor_token) DO UPDATE
    SET visitor_name = EXCLUDED.visitor_name,
        last_visited_at = now()
  RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'active', true,
    'blocked', false,
    'id', v_row.id,
    'student_code', v_row.student_code,
    'visitor_name', v_row.visitor_name,
    'first_visited_at', v_row.first_visited_at,
    'last_visited_at', v_row.last_visited_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.touch_student_visitor(
  p_visitor_token uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.student_visitors%ROWTYPE;
BEGIN
  IF p_visitor_token IS NULL THEN
    RETURN jsonb_build_object('active', false, 'blocked', false);
  END IF;

  SELECT * INTO v_row
  FROM public.student_visitors
  WHERE visitor_token = p_visitor_token;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('active', false, 'blocked', false);
  END IF;

  IF v_row.is_blocked THEN
    RETURN jsonb_build_object(
      'active', false,
      'blocked', true,
      'visitor_name', v_row.visitor_name
    );
  END IF;

  UPDATE public.student_visitors
  SET last_visited_at = now()
  WHERE id = v_row.id
  RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'active', true,
    'blocked', false,
    'student_code', v_row.student_code,
    'visitor_name', v_row.visitor_name,
    'first_visited_at', v_row.first_visited_at,
    'last_visited_at', v_row.last_visited_at
  );
END;
$$;

-- Helper for Storage RLS: verifies upload path is a PDF inside an active, non-blocked visitor folder
CREATE OR REPLACE FUNCTION public.is_active_visitor_folder(object_name text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, storage
AS $$
DECLARE
  v_parts text[];
  v_token uuid;
BEGIN
  IF object_name IS NULL OR object_name LIKE '%..%' THEN
    RETURN false;
  END IF;

  IF lower(right(trim(object_name), 4)) <> '.pdf' THEN
    RETURN false;
  END IF;

  v_parts := storage.foldername(object_name);
  IF array_length(v_parts, 1) <> 2 OR v_parts[1] <> 'visitors' THEN
    RETURN false;
  END IF;

  BEGIN
    v_token := v_parts[2]::uuid;
  EXCEPTION WHEN invalid_text_representation THEN
    RETURN false;
  END;

  RETURN EXISTS (
    SELECT 1
    FROM public.student_visitors
    WHERE visitor_token = v_token
      AND is_blocked = false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.is_active_visitor_folder(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_visitor_folder(text) TO anon, authenticated;

-- 3. Allow student visitors to upload PDFs safely (without deleting notes when a visitor is removed)
ALTER TABLE public.resources
  ALTER COLUMN uploaded_by DROP NOT NULL;

ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS visitor_id uuid REFERENCES public.student_visitors(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_resources_visitor_id
  ON public.resources (visitor_id);

-- Update uploader trigger: check visitor_id first, then authenticated profile
CREATE OR REPLACE FUNCTION public.enforce_resource_uploader()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
  v_division text;
  v_visitor public.student_visitors%ROWTYPE;
BEGIN
  IF NEW.visitor_id IS NOT NULL THEN
    SELECT * INTO v_visitor
    FROM public.student_visitors
    WHERE id = NEW.visitor_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Student visitor session not found.';
    END IF;

    IF v_visitor.is_blocked THEN
      RAISE EXCEPTION 'Blocked students cannot upload resources.';
    END IF;

    NEW.uploaded_by := NULL;
    NEW.uploaded_by_name := v_visitor.visitor_name;
    NEW.uploaded_by_division := COALESCE(v_visitor.student_code, 'AI & Data Science');
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL THEN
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
  END IF;

  RAISE EXCEPTION 'Valid student visitor or authenticated profile is required.';
END;
$$;

-- Secure RPC for active (non-blocked) student visitors to register uploaded PDF metadata
CREATE OR REPLACE FUNCTION public.create_student_resource(
  p_visitor_token uuid,
  p_title text,
  p_description text,
  p_semester integer,
  p_subject text,
  p_unit text,
  p_category text,
  p_academic_year text,
  p_file_name text,
  p_file_path text,
  p_file_size_bytes bigint
)
RETURNS public.resources
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, storage
AS $$
DECLARE
  v_visitor public.student_visitors%ROWTYPE;
  v_max_mb integer;
  v_row public.resources%ROWTYPE;
BEGIN
  IF p_visitor_token IS NULL THEN
    RAISE EXCEPTION 'Visitor session token is required.';
  END IF;

  SELECT * INTO v_visitor
  FROM public.student_visitors
  WHERE visitor_token = p_visitor_token;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid or removed student session. Please enter your name again.';
  END IF;

  IF v_visitor.is_blocked THEN
    RAISE EXCEPTION 'Your access has been blocked by the administrator.';
  END IF;

  IF trim(coalesce(p_title, '')) = '' OR char_length(trim(p_title)) > 200 THEN
    RAISE EXCEPTION 'Document title is required (max 200 characters).';
  END IF;

  IF p_semester IS NULL OR p_semester NOT BETWEEN 1 AND 8 THEN
    RAISE EXCEPTION 'Valid semester (1-8) is required.';
  END IF;

  IF trim(coalesce(p_subject, '')) = ''
     OR trim(coalesce(p_unit, '')) = ''
     OR trim(coalesce(p_category, '')) = ''
     OR trim(coalesce(p_academic_year, '')) = '' THEN
    RAISE EXCEPTION 'Subject, unit, category, and academic year are required.';
  END IF;

  SELECT max_upload_size_mb INTO v_max_mb
  FROM public.platform_settings
  WHERE id = 1;

  v_max_mb := COALESCE(v_max_mb, 15);

  IF p_file_size_bytes IS NULL
     OR p_file_size_bytes <= 0
     OR p_file_size_bytes > (v_max_mb::bigint * 1024 * 1024) THEN
    RAISE EXCEPTION 'File size exceeds the configured % MB limit.', v_max_mb;
  END IF;

  IF trim(coalesce(p_file_name, '')) = '' OR lower(right(trim(p_file_name), 4)) <> '.pdf' THEN
    RAISE EXCEPTION 'Only PDF files are allowed.';
  END IF;

  IF p_file_path IS NULL
     OR p_file_path LIKE '%..%'
     OR lower(right(trim(p_file_path), 4)) <> '.pdf'
     OR p_file_path NOT LIKE ('visitors/' || p_visitor_token::text || '/%') THEN
    RAISE EXCEPTION 'Invalid file path for this student session.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM storage.objects
    WHERE bucket_id = 'academic-resources'
      AND name = p_file_path
  ) THEN
    RAISE EXCEPTION 'Uploaded PDF file not found in academic-resources storage.';
  END IF;

  INSERT INTO public.resources (
    title,
    description,
    semester,
    subject,
    unit,
    category,
    academic_year,
    file_name,
    file_path,
    file_type,
    file_size_bytes,
    visitor_id,
    uploaded_by_name,
    uploaded_by_division
  )
  VALUES (
    trim(p_title),
    COALESCE(trim(p_description), ''),
    p_semester,
    trim(p_subject),
    trim(p_unit),
    trim(p_category),
    trim(p_academic_year),
    trim(p_file_name),
    p_file_path,
    'PDF',
    p_file_size_bytes,
    v_visitor.id,
    v_visitor.visitor_name,
    COALESCE(v_visitor.student_code, 'AI & Data Science')
  )
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.create_student_resource(uuid, text, text, integer, text, text, text, text, text, text, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_student_resource(uuid, text, text, integer, text, text, text, text, text, text, bigint) TO anon, authenticated;

-- 4. Storage RLS Policies for academic-resources bucket
--    Split cleanly between anon (active visitor folders only) and authenticated (admins/approved members/active visitors)
DROP POLICY IF EXISTS "storage_insert_own_folder_approved" ON storage.objects;
DROP POLICY IF EXISTS "storage_insert_approved_only" ON storage.objects;
DROP POLICY IF EXISTS "storage_insert_students_and_members" ON storage.objects;
DROP POLICY IF EXISTS "storage_insert_anon_visitors" ON storage.objects;
DROP POLICY IF EXISTS "storage_insert_authenticated_users" ON storage.objects;

CREATE POLICY "storage_insert_anon_visitors"
  ON storage.objects FOR INSERT
  TO anon
  WITH CHECK (
    bucket_id = 'academic-resources'
    AND public.is_active_visitor_folder(name)
  );

CREATE POLICY "storage_insert_authenticated_users"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'academic-resources'
    AND (
      public.is_admin()
      OR public.is_active_visitor_folder(name)
      OR (
        public.is_approved_member()
        AND (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );
