-- ============================================================================
-- AIDS WALE — Verified Single-Account Administrator Promotion Script
-- Run this ONLY in Supabase Dashboard -> SQL Editor AFTER:
--   1. Running supabase/migrations/202612070001_initial_schema.sql
--   2. Signing in once with Google at /admin/login using srbirari30@gmail.com
-- Promotes ONLY: srbirari30@gmail.com
-- Does NOT delete existing data, modify student rows, or weaken RLS.
-- ============================================================================

DO $$
DECLARE
  v_target_email constant text := lower(trim('srbirari30@gmail.com'));
  v_auth_count integer;
  v_auth_id uuid;
  v_full_name text;
  v_profile_count integer;
  v_affected_rows integer := 0;
  v_final_role text;
  v_final_status text;
BEGIN
  -- 1. Verify the intended Google/Auth account exists in auth.users
  SELECT count(*)
  INTO v_auth_count
  FROM auth.users
  WHERE lower(email) = v_target_email;

  IF v_auth_count = 0 THEN
    RAISE EXCEPTION 'No auth.users record found for "%". Sign in once via /admin/login with Google first, then re-run this script.', v_target_email;
  ELSIF v_auth_count > 1 THEN
    RAISE EXCEPTION 'Expected exactly 1 auth.users record for "%", found %. Aborting safely.', v_target_email, v_auth_count;
  END IF;

  SELECT id,
         COALESCE(
           NULLIF(trim(raw_user_meta_data->>'full_name'), ''),
           NULLIF(trim(raw_user_meta_data->>'name'), ''),
           'AIDS WALE Administrator'
         )
  INTO v_auth_id, v_full_name
  FROM auth.users
  WHERE lower(email) = v_target_email;

  -- 2. Check whether a corresponding public.profiles row already exists
  SELECT count(*)
  INTO v_profile_count
  FROM public.profiles
  WHERE id = v_auth_id OR lower(email) = v_target_email;

  IF v_profile_count > 1 THEN
    RAISE EXCEPTION 'Duplicate profile records detected for "%". Aborting safely.', v_target_email;
  ELSIF v_profile_count = 0 THEN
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
      approved_at,
      reviewed_by
    )
    VALUES (
      v_auth_id,
      v_full_name,
      v_target_email,
      'ADMIN-OWNER-01',
      true,
      'AI & Data Science',
      'BE-AIDS-A',
      '2026-27',
      'admin',
      'approved',
      now(),
      'Owner Bootstrap'
    );
    GET DIAGNOSTICS v_affected_rows = ROW_COUNT;
  ELSE
    UPDATE public.profiles
    SET role = 'admin',
        status = 'approved',
        student_id_verified = true,
        approved_at = COALESCE(approved_at, now()),
        reviewed_by = 'Owner Bootstrap'
    WHERE id = v_auth_id
      AND lower(email) = v_target_email;
    GET DIAGNOSTICS v_affected_rows = ROW_COUNT;
  END IF;

  IF v_affected_rows <> 1 THEN
    RAISE EXCEPTION 'Promotion failed: expected 1 row updated/inserted, got %.', v_affected_rows;
  END IF;

  SELECT role, status
  INTO v_final_role, v_final_status
  FROM public.profiles
  WHERE id = v_auth_id;

  IF v_final_role <> 'admin' OR v_final_status <> 'approved' THEN
    RAISE EXCEPTION 'Post-update verification failed for % (role=%, status=%).', v_target_email, v_final_role, v_final_status;
  END IF;

  RAISE NOTICE 'Successfully verified and promoted administrator profile % (%) with role=% and status=%.', v_auth_id, v_target_email, v_final_role, v_final_status;
END;
$$;
