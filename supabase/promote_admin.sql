-- ============================================================================
-- AIDS WALE — Safe Administrator Promotion Script
-- Run this ONLY in Supabase Dashboard -> SQL Editor AFTER signing up normally
-- through /register and confirming your email address.
-- Replace 'YOUR_ADMIN_EMAIL_HERE' with your actual registered email.
-- ============================================================================

UPDATE public.profiles
SET role = 'admin',
    status = 'approved',
    approved_at = COALESCE(approved_at, now()),
    reviewed_by = 'System Bootstrap'
WHERE lower(email) = lower('YOUR_ADMIN_EMAIL_HERE');
