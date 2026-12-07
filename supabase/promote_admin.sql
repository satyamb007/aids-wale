-- ============================================================================
-- AIDS WALE — Verified Single-Account Administrator Promotion Script
-- Run this ONLY in Supabase Dashboard -> SQL Editor AFTER signing up normally
-- through /register and confirming your email address.
-- Replace 'YOUR_ADMIN_EMAIL_HERE' with your actual registered email.
-- ============================================================================

DO $$
DECLARE
  v_target_email constant text := lower(trim('YOUR_ADMIN_EMAIL_HERE'));
  v_match_count integer;
  v_promoted_id uuid;
BEGIN
  IF v_target_email = '' OR v_target_email = 'your_admin_email_here' THEN
    RAISE EXCEPTION 'Replace YOUR_ADMIN_EMAIL_HERE with your registered email before executing.';
  END IF;

  SELECT count(*)
  INTO v_match_count
  FROM public.profiles
  WHERE lower(email) = v_target_email;

  IF v_match_count = 0 THEN
    RAISE EXCEPTION 'No profile found for email "%". Complete /register and email confirmation first.', v_target_email;
  ELSIF v_match_count > 1 THEN
    RAISE EXCEPTION 'Expected exactly 1 profile for "%", found %. Aborting safely.', v_target_email, v_match_count;
  END IF;

  UPDATE public.profiles
  SET role = 'admin',
      status = 'approved',
      student_id_verified = true,
      approved_at = COALESCE(approved_at, now()),
      reviewed_by = 'System Bootstrap'
  WHERE lower(email) = v_target_email
  RETURNING id INTO v_promoted_id;

  RAISE NOTICE 'Successfully promoted profile % (%) to administrator.', v_promoted_id, v_target_email;
END;
$$;
